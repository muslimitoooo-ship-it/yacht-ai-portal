export type VesselTier = "Signature" | "VIP" | "Superyacht";

export interface FleetVessel {
  id: string;
  name: string;
  subtitle: string;
  lengthFt: number;
  cabins: number;
  crewCount: number;
  capacity: number;
  hourlyRate: number;
  minHours: number;
  imageUrl: string;
  features: string[];
  tier: VesselTier;
  description: string;
}

export interface CharterAddon {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  price: number;
  category: "Entertainment" | "Culinary" | "Watersports" | "Styling" | "Media" | "VIP Arrival";
  popular?: boolean;
}

export interface BrandColors {
  primary: string;
  accent: string;
  surface: string;
}

export interface ClientConfig {
  companyName: string;
  shortMonogram: string;
  tagline: string;
  logoUrl: string;
  brandColors: BrandColors;
  whatsappNumber: string;
  currency: "AED" | "USD" | "EUR" | "GBP";
  location: string;
  marinaAddress: string;
  operatingHours: string;
  includedAmenities: string[];
  dressCode: string;
  foodAndDrinkPolicy: string;
  cancellationPolicy: string;
  fleet: FleetVessel[];
  addons: CharterAddon[];
}

/**
 * ============================================================================
 * MASTER CLIENT CONFIGURATION TEMPLATE
 * ============================================================================
 * Clone this portal for ANY luxury yacht charter or private villa brand
 * in under 2 minutes by updating the values below.
 * Everything—branding, CSS theme variables, pricing math, AI Concierge
 * knowledge, quote generation, and WhatsApp links—reads from this file.
 * ============================================================================
 */
export const clientConfig: ClientConfig = {
  companyName: "Azure Horizon Yachts Dubai",
  shortMonogram: "AH",
  tagline: "Private Luxury Yacht Charters & Bespoke Sea Experiences",
  logoUrl: "", // Optional image URL. Leave empty to render the sleek typography monogram.
  brandColors: {
    primary: "#070B14", // Deep obsidian midnight navy
    accent: "#D4AF37", // Champagne gold
    surface: "#111827", // Elevated slate glass surface
  },
  whatsappNumber: "971500000000", // International format without '+'
  currency: "AED",
  location: "Dubai Harbour & Marina",
  marinaAddress: "Berth A-14, Dubai Harbour Superyacht Marina, Dubai, UAE",
  operatingHours: "Daily, 08:00 AM – 01:00 AM GST (24/7 VIP Concierge)",
  includedAmenities: [
    "Licensed Captain & Dedicated Hospitality Crew",
    "Chilled Artisan Water, Premium Soft Drinks & Fresh Ice",
    "Plush Bath Towels & Sun-Deck Loungers",
    "Bluetooth Surround Sound & High-Speed Starlink Wi-Fi",
    "Fuel for Standard Coastal Route (Marina, Ain Dubai, Palm Jumeirah, Burj Al Arab)",
  ],
  dressCode:
    "Smart Riviera / Resort Chic. Soft-soled shoes or barefoot on teak decks (stiletto heels are stored safely upon boarding).",
  foodAndDrinkPolicy:
    "Guests are welcome to bring their own gourmet catering and beverages at no corkage fee, or reserve our onboard Private Chef & Live Seafood BBQ.",
  cancellationPolicy:
    "Complimentary rescheduling up to 48 hours prior to departure. Full weather-protection guarantee if Dubai Coast Guard advises against sailing.",
  fleet: [
    {
      id: "azimut-55-sovereign",
      name: 'Azimut 55 "Sovereign"',
      subtitle: "Italian Flybridge Cruiser",
      lengthFt: 55,
      cabins: 3,
      crewCount: 3,
      capacity: 14,
      hourlyRate: 1450,
      minHours: 2,
      imageUrl:
        "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1200&q=85",
      features: [
        "Panoramic Flybridge Lounge",
        "Hydraulic Swim Platform",
        "Bose Marine Audio",
        "3 Luxury En-Suite Cabins",
      ],
      tier: "Signature",
      description:
        "Sleek Italian craftsmanship ideal for intimate sunset proposals, executive escapes, and golden-hour family cruising.",
    },
    {
      id: "sunseeker-78-mirage",
      name: 'Sunseeker 78 "Mirage"',
      subtitle: "Performance Motor Yacht",
      lengthFt: 78,
      cabins: 4,
      crewCount: 4,
      capacity: 28,
      hourlyRate: 2600,
      minHours: 3,
      imageUrl:
        "https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&w=1200&q=85",
      features: [
        "Open-Air Wet Bar & Grill",
        "Foredeck Sunbed Cinema",
        "Club-Grade DJ Sound Rig",
        "Dedicated Stewardess Crew",
      ],
      tier: "VIP",
      description:
        "Commanding British design built for high-energy milestone birthdays, stylish yacht soirées, and sunset celebrations.",
    },
    {
      id: "majesty-105-monarch",
      name: 'Majesty 105 "Monarch"',
      subtitle: "Tri-Deck Luxury Superyacht",
      lengthFt: 105,
      cabins: 5,
      crewCount: 6,
      capacity: 45,
      hourlyRate: 4800,
      minHours: 3,
      imageUrl:
        "https://images.unsplash.com/photo-1540946485063-a40da27545f8?auto=format&fit=crop&w=1200&q=85",
      features: [
        "Upper Deck Jacuzzi Spa",
        "Formal Marble Dining Salon",
        "Starlink Gigabit Wi-Fi",
        "VIP Master Suite & Sky Lounge",
      ],
      tier: "Superyacht",
      description:
        "A show-stopping tri-deck sanctuary engineered for corporate hospitality, diplomatic receptions, and VIP private events.",
    },
    {
      id: "benetti-135-imperial",
      name: 'Benetti 135 "Imperial"',
      subtitle: "Flagship Mega Superyacht",
      lengthFt: 135,
      cabins: 6,
      crewCount: 8,
      capacity: 60,
      hourlyRate: 7500,
      minHours: 4,
      imageUrl:
        "https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?auto=format&fit=crop&w=1200&q=85",
      features: [
        "Infinity Beach Club Deck",
        "Heated Sun-Deck Jacuzzi",
        "Private Galley & Wine Cellar",
        "Dedicated 8-Person White-Glove Crew",
      ],
      tier: "Superyacht",
      description:
        "Our crown-jewel 135ft flagship delivering five-star palace hospitality across the Arabian Gulf for up to 60 esteemed guests.",
    },
  ],
  addons: [
    {
      id: "live-dj",
      name: "Live Resident DJ & Pioneer Deck",
      shortLabel: "Live DJ",
      description: "Curated deep-house, Afro-house, or open-format luxury sunset set with pro club sound.",
      price: 1800,
      category: "Entertainment",
      popular: true,
    },
    {
      id: "private-chef-bbq",
      name: "Private Chef & Live Seafood BBQ",
      shortLabel: "Chef & BBQ",
      description: "Onboard executive chef preparing lobster tails, wagyu sliders, sushi platters & artisanal desserts.",
      price: 2900,
      category: "Culinary",
      popular: true,
    },
    {
      id: "jet-ski",
      name: "Jet Ski Thrill Session (1 Hour)",
      shortLabel: "Jet Ski (1hr)",
      description: "Two high-powered Sea-Doo Waverunners delivered directly alongside your yacht near Burj Al Arab.",
      price: 1400,
      category: "Watersports",
    },
    {
      id: "luxury-decor",
      name: "Luxury Floral & Celebration Styling",
      shortLabel: "Floral Decor",
      description: "Bespoke white-and-gold rose arrangements, candlelit table styling, custom signage & balloon arch.",
      price: 2200,
      category: "Styling",
      popular: true,
    },
    {
      id: "photo-video",
      name: "Photographer & 4K Drone Cinematographer",
      shortLabel: "Photo & Drone",
      description: "Editorial photography and cinematic 4K sunset reel delivered within 24 hours.",
      price: 2400,
      category: "Media",
    },
    {
      id: "maybach-transfer",
      name: "Chauffeured Maybach Marina Transfer",
      shortLabel: "Maybach Transfer",
      description: "Door-to-berth round-trip chauffeur service anywhere in Downtown Dubai, DIFC, or Palm Jumeirah.",
      price: 1500,
      category: "VIP Arrival",
    },
  ],
};
