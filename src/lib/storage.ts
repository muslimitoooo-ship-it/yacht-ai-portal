import { clientConfig } from "@/config/clientConfig";
import { calculateCharterEstimate, formatMoney } from "@/lib/pricing";
import type { LeadRecord, LeadStatus } from "@/types/charter";

const STORAGE_KEY = "luxury_charter_concierge_leads_v1";
export const LEADS_UPDATED_EVENT = "luxury-charter-leads-updated";

function getRelativeDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

function getRelativeIsoTimestamp(minutesAgo: number): string {
  const d = new Date(Date.now() - minutesAgo * 60_000);
  return d.toISOString();
}

/**
 * Generates 4 realistic luxury leads deterministically using clientConfig.ts
 * so the Owner Dashboard looks vibrant immediately on first demo load.
 */
export function createSeedLeads(): LeadRecord[] {
  const [vessel1, vessel2, vessel3, vessel4] = clientConfig.fleet;
  const fallbackVessel = vessel1;
  const sovereign = vessel1 ?? fallbackVessel;
  const mirage = vessel2 ?? fallbackVessel;
  const monarch = vessel3 ?? fallbackVessel;
  const imperial = vessel4 ?? monarch;

  const findAddons = (ids: string[]) =>
    clientConfig.addons.filter((addon) => ids.includes(addon.id));

  // Lead 1: High-value Corporate Sunset Charter (~AED 29,300) - HOT VIP
  const lead1Addons = findAddons(["private-chef-bbq", "photo-video"]);
  const lead1Estimate = calculateCharterEstimate(monarch, 5, lead1Addons);

  // Lead 2: Milestone 30th Birthday Party (~AED 16,800) - HOT
  const lead2Addons = findAddons(["live-dj", "luxury-decor", "photo-video"]);
  const lead2Estimate = calculateCharterEstimate(mirage, 4, lead2Addons);

  // Lead 3: Romantic Surprise Proposal (~AED 6,550) - WARM
  const lead3Addons = findAddons(["luxury-decor"]);
  const lead3Estimate = calculateCharterEstimate(sovereign, 3, lead3Addons);

  // Lead 4: Early Low-Budget Browser (~AED 2,900) - COLD
  const lead4Addons = findAddons([]);
  const lead4Estimate = calculateCharterEstimate(sovereign, 2, lead4Addons);

  // Bonus check if client customized fleet differently
  void imperial;

  return [
    {
      id: "seed-lead-1",
      quoteId: `${clientConfig.shortMonogram}-8841`,
      createdAt: getRelativeIsoTimestamp(14),
      status: "New",
      fullName: "Tariq Al-Mansoor",
      whatsapp: "971504829104",
      specialRequests:
        "Hosting 35 senior partners flying in from London & Zurich. Need seamless VIP boarding, halal gourmet seafood menu, and discrete photography.",
      occasion: "Corporate Event",
      guests: 35,
      date: getRelativeDate(5),
      timeSlot: "Sunset",
      durationHours: 5,
      vesselId: monarch.id,
      vesselName: monarch.name,
      vesselTier: monarch.tier,
      addonIds: lead1Addons.map((a) => a.id),
      addonNames: lead1Addons.map((a) => a.name),
      priceEstimate: lead1Estimate,
      itinerary: {
        title: `Executive Sunset Reception Aboard ${monarch.name}`,
        subtitle: `Curated 5-Hour Superyacht Hospitality from ${clientConfig.location}`,
        language: "English",
        highlights: [
          {
            time: "16:00",
            title: "Red-Carpet Marina Embarkation",
            description:
              "Private berth welcome with chilled Arabic dates, sparkling botanical welcome drinks, and executive crew introductions.",
          },
          {
            time: "17:15",
            title: "Golden-Hour Cruise Past Ain Dubai & Palm Jumeirah",
            description:
              "Panoramic networking on the upper sky-lounge while cruising Dubai's iconic skyline with discreet 4K visual coverage.",
          },
          {
            time: "18:30",
            title: "Chef-Prepared Live Seafood & Wagyu Tasting",
            description:
              "Bespoke halal gourmet dining anchored in calm waters facing Burj Al Arab under twilight illumination.",
          },
          {
            time: "20:30",
            title: "Illuminated Marina Return & Chauffeured Disembarkation",
            description:
              "Artisanal espresso, petit fours, and smooth priority docking back at Dubai Harbour.",
          },
        ],
        conciergeNote:
          "Priority captain hold recommended immediately due to peak weekend superyacht demand.",
      },
      qualification: {
        score: "HOT",
        estimatedValue: lead1Estimate.exactTotal,
        aiSummary: `High-value 35-guest corporate charter on ${monarch.name} (${formatMoney(
          lead1Estimate.exactTotal
        )}) departing in 5 days with culinary & media upsells.`,
        reasoning:
          "Superyacht tier selection, 5-hour duration, imminent charter date, corporate budget authority, and multiple high-margin add-ons.",
        suggestedWhatsAppReply: `Good evening Mr. Al-Mansoor, this is the Senior Charter Director at ${clientConfig.companyName}. We have placed a complimentary 2-hour priority hold on ${monarch.name} for your 35-guest executive sunset charter on ${getRelativeDate(
          5
        )} (${formatMoney(
          lead1Estimate.minEstimate
        )}–${formatMoney(
          lead1Estimate.maxEstimate
        )}). Our Executive Chef has already prepared a bespoke halal seafood menu for your London & Zurich partners—may I share the berth map and finalize your lock-in?`,
      },
      source: "Demo Seed",
    },
    {
      id: "seed-lead-2",
      quoteId: `${clientConfig.shortMonogram}-7429`,
      createdAt: getRelativeIsoTimestamp(47),
      status: "Contacted",
      fullName: "Elena Rostova",
      whatsapp: "971589123401",
      specialRequests:
        "30th Birthday sunset yacht party! White & gold floral vibe, deep house DJ set, and drone video for Instagram.",
      occasion: "Birthday Party",
      guests: 22,
      date: getRelativeDate(9),
      timeSlot: "Sunset",
      durationHours: 4,
      vesselId: mirage.id,
      vesselName: mirage.name,
      vesselTier: mirage.tier,
      addonIds: lead2Addons.map((a) => a.id),
      addonNames: lead2Addons.map((a) => a.name),
      priceEstimate: lead2Estimate,
      itinerary: {
        title: `Golden 30th Soirée Aboard ${mirage.name}`,
        subtitle: "4-Hour Sunset Celebration with Live DJ & Bespoke Styling",
        language: "English",
        highlights: [
          {
            time: "16:00",
            title: "Champagne-Gold Deck Reveal",
            description:
              "Step aboard to custom white-and-gold rose installations and an opening melodic deep-house set by our resident DJ.",
          },
          {
            time: "17:15",
            title: "Atlantis The Royal Aerial Drone Shoot",
            description:
              "Golden-hour cruising along the Palm crescent with 4K drone cinematography capturing every celebration moment.",
          },
          {
            time: "18:45",
            title: "Twilight Anchor & Birthday Toast",
            description:
              "Pause off Burj Al Arab for candlelit cake presentation, curated playlists, and skyline views.",
          },
          {
            time: "19:45",
            title: "Night Skyline Cruise Back to Marina",
            description:
              "High-energy closing set as Dubai Marina's towers light up the waterfront.",
          },
        ],
        conciergeNote:
          "Resident DJ and floral stylist have confirmed matching slot availability.",
      },
      qualification: {
        score: "HOT",
        estimatedValue: lead2Estimate.exactTotal,
        aiSummary: `Milestone 30th birthday for 22 guests on ${mirage.name} with 3 premium add-ons (${formatMoney(
          lead2Estimate.exactTotal
        )}).`,
        reasoning:
          "Clear celebration date, strong emotional purchase intent, and three high-margin experience add-ons (DJ, Floral Styling, Drone Media).",
        suggestedWhatsAppReply: `Hi Elena! Happy early 30th from ${clientConfig.companyName} ✨ Your quote ${clientConfig.shortMonogram}-7429 for ${mirage.name} (22 guests, Sunset slot on ${getRelativeDate(
          9
        )}) looks incredible—our resident Afro/deep-house DJ and floral styling team are available for your white & gold theme. Would you like to lock the date with a quick 20% deposit link?`,
      },
      source: "Demo Seed",
    },
    {
      id: "seed-lead-3",
      quoteId: `${clientConfig.shortMonogram}-5193`,
      createdAt: getRelativeIsoTimestamp(135),
      status: "New",
      fullName: "Marcus Vance",
      whatsapp: "447700900412",
      specialRequests:
        "Planning a surprise proposal at sunset—need rose petals on the bow and discreet crew coordination before she sees the ring.",
      occasion: "Proposal / Romantic",
      guests: 2,
      date: getRelativeDate(18),
      timeSlot: "Sunset",
      durationHours: 3,
      vesselId: sovereign.id,
      vesselName: sovereign.name,
      vesselTier: sovereign.tier,
      addonIds: lead3Addons.map((a) => a.id),
      addonNames: lead3Addons.map((a) => a.name),
      priceEstimate: lead3Estimate,
      itinerary: {
        title: `Private Sunset Proposal Aboard ${sovereign.name}`,
        subtitle: "3-Hour Intimate Arabian Gulf Escape for Two",
        language: "English",
        highlights: [
          {
            time: "16:30",
            title: "Discreet Private Boarding",
            description:
              "Relaxed VIP welcome designed to keep the surprise completely hidden while cruising out of Dubai Harbour.",
          },
          {
            time: "17:40",
            title: "The Golden-Hour Bow Reveal",
            description:
              "As the sun sets behind Atlantis, our crew unveils the rose-petal bow sanctuary for your unforgettable proposal moment.",
          },
          {
            time: "18:30",
            title: "Candlelit Celebration Under the Stars",
            description:
              "Private flybridge toast with chilled mocktails/champagne service and uninterrupted skyline views.",
          },
        ],
        conciergeNote:
          "Upsell opportunity: Suggest adding our 4K hidden photographer to capture the proposal candidly.",
      },
      qualification: {
        score: "WARM",
        estimatedValue: lead3Estimate.exactTotal,
        aiSummary: `Intimate 2-guest surprise proposal on ${sovereign.name} (${formatMoney(
          lead3Estimate.exactTotal
        )}) in 18 days—great upsell fit for Photographer.`,
        reasoning:
          "High-emotion milestone event with floral styling selected, mid-range ticket value, and strong opportunity to upsell photography/transfer.",
        suggestedWhatsAppReply: `Hello Marcus, congratulations in advance on your upcoming proposal! Our concierge team at ${clientConfig.companyName} specializes in secret bow setups aboard ${sovereign.name}. Everything stays 100% discreet until the sunset cue. Would you also like us to arrange a discreet undercover photographer to capture the moment?`,
      },
      source: "Demo Seed",
    },
    {
      id: "seed-lead-4",
      quoteId: `${clientConfig.shortMonogram}-3018`,
      createdAt: getRelativeIsoTimestamp(290),
      status: "New",
      fullName: "Liam O'Connor",
      whatsapp: "353870001928",
      specialRequests:
        "Just checking prices for next month with friends, do you offer any last-minute discounts?",
      occasion: "Family Day",
      guests: 8,
      date: getRelativeDate(34),
      timeSlot: "Morning",
      durationHours: 2,
      vesselId: sovereign.id,
      vesselName: sovereign.name,
      vesselTier: sovereign.tier,
      addonIds: [],
      addonNames: [],
      priceEstimate: lead4Estimate,
      itinerary: {
        title: `Morning Coastal Cruise Aboard ${sovereign.name}`,
        subtitle: "2-Hour Scenic Marina & JBR Excursion",
        language: "English",
        highlights: [
          {
            time: "09:30",
            title: "Morning Departure from Dubai Harbour",
            description:
              "Crisp morning breeze cruising past Bluewaters Island and Ain Dubai.",
          },
          {
            time: "10:30",
            title: "Lagoon Swim Stop",
            description:
              "Drop anchor in calm morning waters with hydraulic swim platform access and plush towels.",
          },
          {
            time: "11:30",
            title: "Return to Berth",
            description: "Smooth return ahead of midday heat.",
          },
        ],
        conciergeNote:
          "Price-sensitive early researcher. Send automated weekday morning special without heavy manual follow-up.",
      },
      qualification: {
        score: "COLD",
        estimatedValue: lead4Estimate.exactTotal,
        aiSummary: `Early price-shopping inquiry for minimum 2hr morning slot (${formatMoney(
          lead4Estimate.exactTotal
        )}), requesting discounts for next month.`,
        reasoning:
          "Minimum duration, zero add-ons, distant date (34 days out), and explicit discount shopping language.",
        suggestedWhatsAppReply: `Hi Liam, thanks for reaching out to ${clientConfig.companyName}! For your 8-guest morning cruise on ${sovereign.name}, our best value is a weekday 3-hour slot where we include complimentary soft drinks, ice, and towels. Let us know once your travel dates are fixed and we'll send our best available berth timing!`,
      },
      source: "Demo Seed",
    },
  ];
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitLeadsUpdated(): void {
  if (isBrowser()) {
    window.dispatchEvent(new Event(LEADS_UPDATED_EVENT));
  }
}

/**
 * Clean storage abstraction layer (localStorage today; swap for Supabase/Postgres tomorrow).
 */
export const leadStorage = {
  getLeads(): LeadRecord[] {
    if (!isBrowser()) {
      return createSeedLeads();
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSeedLeads();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as LeadRecord[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        const seeded = createSeedLeads();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      return parsed;
    } catch {
      return createSeedLeads();
    }
  },

  addLead(lead: LeadRecord): LeadRecord[] {
    const existing = this.getLeads();
    const updated = [lead, ...existing];
    if (isBrowser()) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota errors in private browsing
      }
      emitLeadsUpdated();
    }
    return updated;
  },

  updateLeadStatus(leadId: string, status: LeadStatus): LeadRecord[] {
    const existing = this.getLeads();
    const updated = existing.map((lead) =>
      lead.id === leadId ? { ...lead, status } : lead
    );
    if (isBrowser()) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota errors
      }
      emitLeadsUpdated();
    }
    return updated;
  },

  resetDemoLeads(): LeadRecord[] {
    const seeded = createSeedLeads();
    if (isBrowser()) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      } catch {
        // Ignore quota errors
      }
      emitLeadsUpdated();
    }
    return seeded;
  },
};
