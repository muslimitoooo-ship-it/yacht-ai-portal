import type { VesselTier } from "@/config/clientConfig";

export type OccasionType =
  | "Sunset Cruise"
  | "Birthday Party"
  | "Corporate Event"
  | "Proposal / Romantic"
  | "Family Day";

export type TimeSlotType = "Morning" | "Sunset" | "Night";

export type LeadScore = "HOT" | "WARM" | "COLD";

export type LeadStatus = "New" | "Contacted" | "Confirmed";

export interface PriceEstimate {
  baseCharter: number;
  addonsTotal: number;
  exactTotal: number;
  minEstimate: number;
  maxEstimate: number;
  currency: string;
}

export interface ItineraryStep {
  time: string;
  title: string;
  description: string;
}

export interface AIQualification {
  score: LeadScore;
  estimatedValue: number;
  aiSummary: string;
  reasoning: string;
  suggestedWhatsAppReply: string;
}

export interface GeneratedItinerary {
  title: string;
  subtitle: string;
  language: string;
  highlights: ItineraryStep[];
  conciergeNote: string;
}

export interface QuoteGenerationRequest {
  occasion: OccasionType;
  guests: number;
  date: string;
  timeSlot: TimeSlotType;
  durationHours: number;
  vesselId: string;
  addonIds: string[];
  fullName: string;
  whatsapp: string;
  specialRequests?: string;
}

export interface QuoteGenerationResponse {
  quoteId: string;
  priceEstimate: PriceEstimate;
  itinerary: GeneratedItinerary;
  qualification: AIQualification;
  usedFallback: boolean;
}

export interface LeadRecord {
  id: string;
  quoteId: string;
  createdAt: string;
  status: LeadStatus;
  fullName: string;
  whatsapp: string;
  specialRequests: string;
  occasion: OccasionType;
  guests: number;
  date: string;
  timeSlot: TimeSlotType;
  durationHours: number;
  vesselId: string;
  vesselName: string;
  vesselTier: VesselTier;
  addonIds: string[];
  addonNames: string[];
  priceEstimate: PriceEstimate;
  itinerary: GeneratedItinerary;
  qualification: AIQualification;
  source: "Live Portal" | "Demo Seed";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
