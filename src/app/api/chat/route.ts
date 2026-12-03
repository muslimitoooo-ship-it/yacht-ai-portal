import { NextResponse } from "next/server";
import { clientConfig } from "@/config/clientConfig";
import { generateFallbackChatReply } from "@/lib/fallbacks";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/gemini";
import { formatMoney } from "@/lib/pricing";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { messages?: IncomingMessage[] };
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const lastUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content?.trim() ?? "";

    if (!lastUserMessage) {
      return NextResponse.json(
        { reply: "How may our Private Charter Concierge assist you today?", usedFallback: true },
        { status: 200 }
      );
    }

    const aiClient = getGeminiClient();
    if (!aiClient) {
      return NextResponse.json({
        reply: generateFallbackChatReply(lastUserMessage),
        usedFallback: true,
      });
    }

    const fleetContext = clientConfig.fleet
      .map(
        (v) =>
          `- ${v.name} (${v.tier}, ${v.lengthFt}ft): max ${v.capacity} guests, ${formatMoney(
            v.hourlyRate
          )}/hr (min ${v.minHours} hrs). Features: ${v.features.join(", ")}.`
      )
      .join("\n");

    const addonsContext = clientConfig.addons
      .map((a) => `- ${a.name}: ${formatMoney(a.price)} (${a.description})`)
      .join("\n");

    const systemInstruction = `You are the Private AI Yacht Concierge for ${clientConfig.companyName} in ${clientConfig.location}.
Always reply in the exact same language the user writes in (English, Arabic, French, or Russian).
Keep answers concise (2–5 sentences max), warm, refined, and five-star luxury in tone.
Never invent prices or yachts outside the official company data below. Always politely nudge the guest to complete the 30-second Instant Charter Quote Builder on the page for an exact estimate and bespoke itinerary.

OFFICIAL COMPANY KNOWLEDGE BASE:
- Company: ${clientConfig.companyName} — ${clientConfig.tagline}
- Location & Departure Berth: ${clientConfig.marinaAddress} (${clientConfig.location})
- Operating Hours: ${clientConfig.operatingHours}
- Currency: ${clientConfig.currency}
- Included in Every Charter: ${clientConfig.includedAmenities.join("; ")}
- Dress Code: ${clientConfig.dressCode}
- Food & Drinks Policy: ${clientConfig.foodAndDrinkPolicy}
- Cancellation & Weather Policy: ${clientConfig.cancellationPolicy}
- Fleet:
${fleetContext}
- Bespoke Add-Ons:
${addonsContext}`;

    const recentHistory = messages
      .slice(-8)
      .map((m) => `${m.role === "user" ? "Guest" : "Concierge"}: ${m.content}`)
      .join("\n");

    try {
      const interaction = await aiClient.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction: systemInstruction,
        input: `${recentHistory}\nConcierge:`,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        throw new Error("Empty concierge reply");
      }

      return NextResponse.json({ reply, usedFallback: false });
    } catch {
      return NextResponse.json({
        reply: generateFallbackChatReply(lastUserMessage),
        usedFallback: true,
      });
    }
  } catch {
    return NextResponse.json(
      {
        reply: generateFallbackChatReply(""),
        usedFallback: true,
      },
      { status: 200 }
    );
  }
}
