import { NextResponse } from "next/server";
import { clientConfig } from "@/config/clientConfig";
import {
  buildFallbackQuoteOutput,
  detectLanguage,
  scoreLeadDeterministically,
} from "@/lib/fallbacks";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/gemini";
import {
  calculateCharterEstimate,
  formatPriceRange,
  generateQuoteId,
} from "@/lib/pricing";
import type {
  AIQualification,
  GeneratedItinerary,
  LeadScore,
  QuoteGenerationRequest,
  QuoteGenerationResponse,
} from "@/types/charter";

interface GeminiQuotePayload {
  language?: string;
  itineraryTitle?: string;
  itinerarySubtitle?: string;
  highlights?: Array<{ time?: string; title?: string; description?: string }>;
  conciergeNote?: string;
  qualificationScore?: LeadScore;
  qualificationReasoning?: string;
  aiSummary?: string;
  suggestedWhatsAppReply?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<QuoteGenerationRequest>;

    const vessel =
      clientConfig.fleet.find((v) => v.id === body.vesselId) ?? clientConfig.fleet[0];

    const selectedAddons = clientConfig.addons.filter((addon) =>
      Array.isArray(body.addonIds) ? body.addonIds.includes(addon.id) : false
    );

    const occasion = body.occasion ?? "Sunset Cruise";
    const guests = Math.max(2, Math.min(60, Number(body.guests) || 10));
    const date = body.date || new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
    const timeSlot = body.timeSlot ?? "Sunset";
    const durationHours = Math.max(
      vessel.minHours,
      Math.min(12, Number(body.durationHours) || vessel.minHours)
    );
    const fullName = (body.fullName || "Valued Guest").trim();
    const whatsapp = (body.whatsapp || "").trim();
    const specialRequests = (body.specialRequests || "").trim();

    // CRITICAL PRICING RULE: 100% deterministic math from clientConfig.ts
    const priceEstimate = calculateCharterEstimate(vessel, durationHours, selectedAddons);
    const quoteId = generateQuoteId();
    const fallback = buildFallbackQuoteOutput({
      quoteId,
      fullName,
      occasion,
      guests,
      date,
      timeSlot,
      durationHours,
      vessel,
      addons: selectedAddons,
      estimate: priceEstimate,
      specialRequests,
    });

    const aiClient = getGeminiClient();
    if (!aiClient) {
      const response: QuoteGenerationResponse = {
        quoteId,
        priceEstimate,
        itinerary: fallback.itinerary,
        qualification: fallback.qualification,
        usedFallback: true,
      };
      return NextResponse.json(response);
    }

    const detectedLang = detectLanguage(`${specialRequests} ${fullName}`);
    const priceRangeText = formatPriceRange(priceEstimate);

    const systemInstruction = [
      `You are the Senior Luxury Yacht Charter Director and AI Lead Qualifier for ${clientConfig.companyName} in ${clientConfig.location}.`,
      `CRITICAL RULES:`,
      `1. NEVER invent, alter, or recalculate any price. Always use the exact deterministic estimate provided: ${priceRangeText} (base calculation: ${priceEstimate.currency} ${priceEstimate.exactTotal}).`,
      `2. Write the itinerary (itineraryTitle, itinerarySubtitle, highlights, conciergeNote) and suggestedWhatsAppReply in the SAME language the client wrote their request in (detected: ${detectedLang}; supported: English, Arabic, French, Russian). If the client wrote in English or left specialRequests empty, write in refined luxury English.`,
      `3. Write aiSummary and qualificationReasoning in concise English for the business owner's CRM dashboard.`,
      `4. Keep the tone ultra-luxury, warm, crisp, five-star hospitality—never generic or robotic.`,
      `5. Return strictly valid JSON matching the requested schema.`,
    ].join("\n");

    const promptInput = JSON.stringify({
      company: clientConfig.companyName,
      location: clientConfig.location,
      marinaAddress: clientConfig.marinaAddress,
      quoteId,
      client: {
        fullName,
        whatsapp,
        specialRequests: specialRequests || "None specified",
      },
      charter: {
        occasion,
        guests,
        date,
        timeSlot,
        durationHours,
        vessel: {
          name: vessel.name,
          tier: vessel.tier,
          lengthFt: vessel.lengthFt,
          capacity: vessel.capacity,
          features: vessel.features,
        },
        selectedAddons: selectedAddons.map((a) => a.name),
      },
      deterministicPrice: {
        currency: priceEstimate.currency,
        exactTotal: priceEstimate.exactTotal,
        rangeText: priceRangeText,
      },
    });

    try {
      const interaction = await aiClient.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction: systemInstruction,
        input: `Generate a 4-stop bespoke charter itinerary and internal lead qualification JSON for this inquiry:\n${promptInput}`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              language: { type: "string" },
              itineraryTitle: { type: "string" },
              itinerarySubtitle: { type: "string" },
              highlights: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    time: { type: "string" },
                    title: { type: "string" },
                    description: { type: "string" },
                  },
                  required: ["time", "title", "description"],
                },
              },
              conciergeNote: { type: "string" },
              qualificationScore: {
                type: "string",
                enum: ["HOT", "WARM", "COLD"],
              },
              qualificationReasoning: { type: "string" },
              aiSummary: { type: "string" },
              suggestedWhatsAppReply: { type: "string" },
            },
            required: [
              "language",
              "itineraryTitle",
              "itinerarySubtitle",
              "highlights",
              "conciergeNote",
              "qualificationScore",
              "qualificationReasoning",
              "aiSummary",
              "suggestedWhatsAppReply",
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("Empty Gemini response");
      }

      const parsed = JSON.parse(rawText) as GeminiQuotePayload;

      const validHighlights =
        Array.isArray(parsed.highlights) && parsed.highlights.length >= 2
          ? parsed.highlights.slice(0, 4).map((h, idx) => ({
              time: h.time || fallback.itinerary.highlights[idx]?.time || "17:00",
              title: h.title || fallback.itinerary.highlights[idx]?.title || "Curated Experience",
              description:
                h.description ||
                fallback.itinerary.highlights[idx]?.description ||
                "Bespoke onboard hospitality.",
            }))
          : fallback.itinerary.highlights;

      const deterministicScore = scoreLeadDeterministically({
        vessel,
        durationHours,
        guests,
        addons: selectedAddons,
        estimate: priceEstimate,
        occasion,
        date,
        specialRequests,
      });

      const validScore: LeadScore =
        parsed.qualificationScore === "HOT" ||
        parsed.qualificationScore === "WARM" ||
        parsed.qualificationScore === "COLD"
          ? parsed.qualificationScore
          : deterministicScore.score;

      const itinerary: GeneratedItinerary = {
        title: parsed.itineraryTitle || fallback.itinerary.title,
        subtitle: parsed.itinerarySubtitle || fallback.itinerary.subtitle,
        language: parsed.language || detectedLang,
        highlights: validHighlights,
        conciergeNote: parsed.conciergeNote || fallback.itinerary.conciergeNote,
      };

      const qualification: AIQualification = {
        score: validScore,
        // Always pin estimatedValue to our deterministic math
        estimatedValue: priceEstimate.exactTotal,
        aiSummary: parsed.aiSummary || fallback.qualification.aiSummary,
        reasoning: parsed.qualificationReasoning || deterministicScore.reasoning,
        suggestedWhatsAppReply:
          parsed.suggestedWhatsAppReply || fallback.qualification.suggestedWhatsAppReply,
      };

      const response: QuoteGenerationResponse = {
        quoteId,
        priceEstimate,
        itinerary,
        qualification,
        usedFallback: false,
      };

      return NextResponse.json(response);
    } catch {
      // Graceful fallback on rate limits, network errors, or invalid API key
      const response: QuoteGenerationResponse = {
        quoteId,
        priceEstimate,
        itinerary: fallback.itinerary,
        qualification: fallback.qualification,
        usedFallback: true,
      };
      return NextResponse.json(response);
    }
  } catch {
    return NextResponse.json(
      { error: "Unable to process quote request. Please verify your details." },
      { status: 400 }
    );
  }
}
