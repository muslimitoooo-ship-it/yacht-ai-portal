"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Cake,
  Calendar,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Crown,
  Flower2,
  Heart,
  Loader2,
  Lock,
  MessageCircle,
  Moon,
  Music,
  RotateCcw,
  Ship,
  Sparkles,
  Sun,
  Sunset,
  Users,
  Waves,
} from "lucide-react";
import { clientConfig, type CharterAddon, type FleetVessel } from "@/config/clientConfig";
import {
  buildClientConfirmationMessage,
  buildWhatsAppUrl,
  calculateCharterEstimate,
  formatMoney,
  formatPriceRange,
} from "@/lib/pricing";
import type {
  LeadRecord,
  OccasionType,
  QuoteGenerationResponse,
  TimeSlotType,
} from "@/types/charter";

interface QuoteBuilderProps {
  onLeadCreated: (lead: LeadRecord) => void;
  onOpenAdminDemo: () => void;
}

const OCCASIONS: Array<{
  id: OccasionType;
  label: string;
  caption: string;
  icon: typeof Sunset;
}> = [
  {
    id: "Sunset Cruise",
    label: "Sunset Cruise",
    caption: "Golden-hour skyline & coastal lounge",
    icon: Sunset,
  },
  {
    id: "Birthday Party",
    label: "Birthday Party",
    caption: "VIP celebration with music & styling",
    icon: Cake,
  },
  {
    id: "Corporate Event",
    label: "Corporate Event",
    caption: "Executive hospitality & partner hosting",
    icon: Briefcase,
  },
  {
    id: "Proposal / Romantic",
    label: "Proposal / Romantic",
    caption: "Intimate sunset reveal for two",
    icon: Heart,
  },
  {
    id: "Family Day",
    label: "Family Day",
    caption: "Relaxed lagoon swim & private crew",
    icon: Waves,
  },
];

const TIME_SLOTS: Array<{
  id: TimeSlotType;
  label: string;
  window: string;
  badge?: string;
  icon: typeof Sun;
}> = [
  { id: "Morning", label: "Morning", window: "09:00 – 13:00", icon: Sun },
  {
    id: "Sunset",
    label: "Sunset",
    window: "16:00 – 20:00",
    badge: "Most Requested",
    icon: Sunset,
  },
  { id: "Night", label: "Night", window: "20:30 – 00:30", icon: Moon },
];

const STEPS = [
  { number: 1, title: "Experience & Guests" },
  { number: 2, title: "Date, Duration & Vessel" },
  { number: 3, title: "Bespoke Add-Ons" },
  { number: 4, title: "AI Estimate & Itinerary" },
] as const;

function getAddonIcon(category: CharterAddon["category"]) {
  switch (category) {
    case "Entertainment":
      return Music;
    case "Culinary":
      return ChefHat;
    case "Watersports":
      return Waves;
    case "Styling":
      return Flower2;
    case "Media":
      return Camera;
    case "VIP Arrival":
      return Car;
    default:
      return Sparkles;
  }
}

function getTierBadgeClasses(tier: FleetVessel["tier"]): string {
  switch (tier) {
    case "Superyacht":
      return "border-[#D4AF37]/60 bg-[#D4AF37]/20 text-[#F5DF98]";
    case "VIP":
      return "border-amber-300/40 bg-amber-400/15 text-amber-200";
    default:
      return "border-sky-300/30 bg-sky-400/10 text-sky-200";
  }
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split("T")[0];
}

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

export function QuoteBuilder({ onLeadCreated, onOpenAdminDemo }: QuoteBuilderProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [occasion, setOccasion] = useState<OccasionType>("Sunset Cruise");
  const [guests, setGuests] = useState<number>(12);
  const [date, setDate] = useState<string>(getDefaultDate);
  const [timeSlot, setTimeSlot] = useState<TimeSlotType>("Sunset");
  const [durationHours, setDurationHours] = useState<number>(4);
  const [selectedVesselId, setSelectedVesselId] = useState<string>(
    clientConfig.fleet[0]?.id ?? ""
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  // Lead Gate Form State
  const [fullName, setFullName] = useState<string>("");
  const [whatsapp, setWhatsapp] = useState<string>("");
  const [specialRequests, setSpecialRequests] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedQuote, setGeneratedQuote] = useState<QuoteGenerationResponse | null>(null);

  // Filter matching yachts based on guest count
  const eligibleVessels = useMemo(
    () => clientConfig.fleet.filter((v) => v.capacity >= guests),
    [guests]
  );

  // Auto-select best matching vessel whenever guest count exceeds current vessel capacity
  useEffect(() => {
    const current = clientConfig.fleet.find((v) => v.id === selectedVesselId);
    if (!current || current.capacity < guests) {
      const firstFit = eligibleVessels[0] ?? clientConfig.fleet[clientConfig.fleet.length - 1];
      if (firstFit) {
        setSelectedVesselId(firstFit.id);
      }
    }
  }, [guests, eligibleVessels, selectedVesselId]);

  const selectedVessel = useMemo(
    () =>
      clientConfig.fleet.find((v) => v.id === selectedVesselId) ?? clientConfig.fleet[0],
    [selectedVesselId]
  );

  // Respect vessel minHours automatically
  useEffect(() => {
    if (selectedVessel && durationHours < selectedVessel.minHours) {
      setDurationHours(selectedVessel.minHours);
    }
  }, [selectedVessel, durationHours]);

  const selectedAddons = useMemo(
    () => clientConfig.addons.filter((addon) => selectedAddonIds.includes(addon.id)),
    [selectedAddonIds]
  );

  // CRITICAL: Deterministic pricing calculated strictly from clientConfig.ts
  const liveEstimate = useMemo(
    () => calculateCharterEstimate(selectedVessel, durationHours, selectedAddons),
    [selectedVessel, durationHours, selectedAddons]
  );

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const handleUnlockItinerary = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = fullName.trim();
    const trimmedPhone = whatsapp.trim();

    if (trimmedName.length < 2) {
      setFormError("Please enter your full name so our concierge can personalize your quote.");
      return;
    }
    if (trimmedPhone.replace(/[^\d]/g, "").length < 7) {
      setFormError("Please enter a valid WhatsApp number including country code.");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch("/api/generate-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion,
          guests,
          date,
          timeSlot,
          durationHours,
          vesselId: selectedVessel.id,
          addonIds: selectedAddonIds,
          fullName: trimmedName,
          whatsapp: trimmedPhone,
          specialRequests: specialRequests.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate quote");
      }

      const data = (await response.json()) as QuoteGenerationResponse;
      setGeneratedQuote(data);

      // Persist immediately to localStorage so Owner Dashboard updates live
      const newLead: LeadRecord = {
        id: `lead-${Date.now()}`,
        quoteId: data.quoteId,
        createdAt: new Date().toISOString(),
        status: "New",
        fullName: trimmedName,
        whatsapp: trimmedPhone,
        specialRequests: specialRequests.trim(),
        occasion,
        guests,
        date,
        timeSlot,
        durationHours,
        vesselId: selectedVessel.id,
        vesselName: selectedVessel.name,
        vesselTier: selectedVessel.tier,
        addonIds: selectedAddons.map((a) => a.id),
        addonNames: selectedAddons.map((a) => a.name),
        priceEstimate: data.priceEstimate,
        itinerary: data.itinerary,
        qualification: data.qualification,
        source: "Live Portal",
      };

      onLeadCreated(newLead);
    } catch {
      setFormError(
        "Something interrupted our concierge desk. Please tap again to unlock your itinerary."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetQuote = () => {
    setGeneratedQuote(null);
    setStep(1);
    setSpecialRequests("");
    setFormError("");
  };

  const whatsappConfirmUrl = useMemo(() => {
    if (!generatedQuote) return "#";
    const msg = buildClientConfirmationMessage({
      quoteId: generatedQuote.quoteId,
      fullName: fullName.trim() || "Valued Guest",
      vesselName: selectedVessel.name,
      occasion,
      date,
      timeSlot,
      durationHours,
      guests,
      addonNames: selectedAddons.map((a) => a.name),
      estimate: generatedQuote.priceEstimate,
      specialRequests,
    });
    return buildWhatsAppUrl(clientConfig.whatsappNumber, msg);
  }, [
    generatedQuote,
    fullName,
    selectedVessel.name,
    occasion,
    date,
    timeSlot,
    durationHours,
    guests,
    selectedAddons,
    specialRequests,
  ]);

  const isArabicItinerary = generatedQuote?.itinerary.language === "Arabic";

  return (
    <section id="quote-builder" className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Section Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            Interactive Charter Configurator
          </p>
          <h2 className="font-serif-luxury mt-1.5 text-3xl font-semibold text-white sm:text-4xl">
            Design Your Private Voyage
          </h2>
        </div>

        {/* Live Deterministic Estimate Pill */}
        <div className="luxury-glass flex w-full min-w-0 items-center gap-3 rounded-2xl px-4 py-3 sm:w-auto">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
            <Crown className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Live Charter Estimate
            </p>
            <p className="truncate text-sm font-semibold tabular-nums text-[#F2DA8B] sm:text-base">
              {formatPriceRange(liveEstimate)}
            </p>
          </div>
        </div>
      </div>

      {/* 4-Step Progress Bar */}
      <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {STEPS.map((s) => {
          const isActive = step === s.number;
          const isCompleted = step > s.number || (s.number === 4 && Boolean(generatedQuote));
          return (
            <button
              key={s.number}
              type="button"
              onClick={() => {
                if (!generatedQuote) {
                  setStep(s.number);
                }
              }}
              disabled={Boolean(generatedQuote)}
              className={`flex min-w-0 items-center gap-2 rounded-2xl border px-3 py-3 text-left transition-all sm:gap-2.5 sm:px-3.5 ${
                isActive
                  ? "border-[#D4AF37]/70 bg-[#D4AF37]/12 text-white shadow-[0_0_24px_-12px_rgba(212,175,55,0.6)]"
                  : isCompleted
                  ? "border-emerald-400/30 bg-emerald-400/5 text-slate-200 hover:border-[#D4AF37]/40"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isActive
                    ? "bg-[#D4AF37] text-[#070B14]"
                    : isCompleted
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-white/10 text-slate-400"
                }`}
              >
                {isCompleted && !isActive ? <Check className="h-3.5 w-3.5" /> : s.number}
              </span>
              <span className="truncate text-xs font-medium sm:text-sm">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Builder Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Interactive Step Area */}
        <div className="min-w-0 lg:col-span-8">
          <div className="luxury-glass rounded-3xl p-5 sm:p-8">
            {/* ================= STEP 1: EXPERIENCE & GUESTS ================= */}
            {step === 1 && (
              <div className="animate-fade-up space-y-8">
                <div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-white sm:text-3xl">
                    1. Select Your Occasion & Guest List
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    We automatically match vessels certified for your exact party size.
                  </p>
                </div>

                {/* Occasion Grid */}
                <div>
                  <label className="mb-3 block text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                    Charter Occasion
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {OCCASIONS.map((item) => {
                      const Icon = item.icon;
                      const active = occasion === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setOccasion(item.id)}
                          className={`group flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                            active
                              ? "border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_25px_-12px_rgba(212,175,55,0.55)]"
                              : "border-white/10 bg-white/[0.02] hover:border-[#D4AF37]/40 hover:bg-white/[0.04]"
                          }`}
                        >
                          <div
                            className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                              active
                                ? "bg-[#D4AF37] text-[#070B14]"
                                : "bg-white/5 text-[#D4AF37] group-hover:bg-[#D4AF37]/15"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="text-sm font-semibold text-white">{item.label}</span>
                          <span className="mt-0.5 text-xs text-slate-400">{item.caption}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Guest Count Slider */}
                <div className="rounded-2xl border border-white/10 bg-[#0A101F]/80 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-[#D4AF37]" />
                      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                        Total Guests Aboard
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-serif-luxury text-3xl font-bold tabular-nums text-white">
                        {guests}
                      </span>
                      <span className="text-xs text-slate-400">guests</span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <input
                      type="range"
                      min={2}
                      max={60}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      aria-label="Number of guests"
                      className="luxury-slider"
                    />
                    <div className="mt-2 flex justify-between text-[11px] text-slate-500">
                      <span>2 Guests (Intimate)</span>
                      <span>20 Guests</span>
                      <span>40 Guests</span>
                      <span>60 Guests (Superyacht)</span>
                    </div>
                  </div>

                  {/* Quick Guest Presets */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[2, 8, 15, 25, 40, 55].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setGuests(preset)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          guests === preset
                            ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#F5DF98]"
                            : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        {preset} guests
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Fleet Compatibility Preview */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                      Fleet Matched for {guests} Guests
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                      {eligibleVessels.length} of {clientConfig.fleet.length} yachts available
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {clientConfig.fleet.map((vessel) => {
                      const fits = vessel.capacity >= guests;
                      const isPicked = selectedVessel.id === vessel.id;
                      return (
                        <button
                          key={vessel.id}
                          type="button"
                          disabled={!fits}
                          onClick={() => fits && setSelectedVesselId(vessel.id)}
                          className={`flex items-center gap-3.5 rounded-2xl border p-3 text-left transition-all ${
                            !fits
                              ? "cursor-not-allowed border-white/5 bg-white/[0.01] opacity-40"
                              : isPicked
                              ? "border-[#D4AF37] bg-[#D4AF37]/10"
                              : "border-white/10 bg-white/[0.02] hover:border-[#D4AF37]/40"
                          }`}
                        >
                          <img
                            src={vessel.imageUrl}
                            alt={vessel.name}
                            className="h-14 w-16 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-semibold text-white">
                                {vessel.name}
                              </p>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getTierBadgeClasses(
                                  vessel.tier
                                )}`}
                              >
                                {vessel.tier}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-400">
                              {fits ? (
                                <>
                                  Up to {vessel.capacity} guests •{" "}
                                  <span className="text-[#E8CD78]">
                                    {formatMoney(vessel.hourlyRate)}/hr
                                  </span>
                                </>
                              ) : (
                                <span>Max {vessel.capacity} guests (too small)</span>
                              )}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step Footer */}
                <div className="flex justify-end border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="gold-gradient-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                  >
                    <span>Continue to Date & Vessel</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 2: DATE, DURATION & VESSEL ================= */}
            {step === 2 && (
              <div className="animate-fade-up space-y-8">
                <div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-white sm:text-3xl">
                    2. Choose Date, Duration & Yacht
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Tailor your departure timing and select from vessels suited for {guests} guests.
                  </p>
                </div>

                {/* Date & Duration Controls */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#0A101F]/80 p-4">
                    <label
                      htmlFor="charter-date"
                      className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Preferred Charter Date
                    </label>
                    <input
                      id="charter-date"
                      type="date"
                      min={getTodayDate()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#0A101F]/80 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                        <Clock className="h-3.5 w-3.5" />
                        Duration
                      </span>
                      <span className="text-sm font-bold tabular-nums text-white">
                        {durationHours} Hours
                      </span>
                    </div>
                    <input
                      type="range"
                      min={selectedVessel.minHours}
                      max={12}
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                      aria-label="Charter duration in hours"
                      className="luxury-slider mt-2"
                    />
                    <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                      <span>Min {selectedVessel.minHours}h for this yacht</span>
                      <span>12h Full Day</span>
                    </div>
                  </div>
                </div>

                {/* Time Slot Selector */}
                <div>
                  <label className="mb-3 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                    Preferred Time Slot
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {TIME_SLOTS.map((slot) => {
                      const Icon = slot.icon;
                      const active = timeSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setTimeSlot(slot.id)}
                          className={`relative rounded-2xl border p-4 text-left transition-all ${
                            active
                              ? "border-[#D4AF37] bg-[#D4AF37]/12"
                              : "border-white/10 bg-white/[0.02] hover:border-[#D4AF37]/40"
                          }`}
                        >
                          {slot.badge && (
                            <span className="absolute right-3 top-3 rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#F2DA8B]">
                              {slot.badge}
                            </span>
                          )}
                          <Icon
                            className={`mb-2 h-4 w-4 ${
                              active ? "text-[#D4AF37]" : "text-slate-400"
                            }`}
                          />
                          <p className="text-sm font-semibold text-white">{slot.label}</p>
                          <p className="text-xs text-slate-400">{slot.window}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Recommended Vessel Cards */}
                <div>
                  <label className="mb-3 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                    Select Your Private Vessel
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {clientConfig.fleet.map((vessel) => {
                      const fits = vessel.capacity >= guests;
                      const active = selectedVessel.id === vessel.id;
                      const isRecommended = eligibleVessels[0]?.id === vessel.id;

                      return (
                        <div
                          key={vessel.id}
                          role="button"
                          tabIndex={fits ? 0 : -1}
                          onClick={() => fits && setSelectedVesselId(vessel.id)}
                          onKeyDown={(e) => {
                            if (fits && (e.key === "Enter" || e.key === " ")) {
                              e.preventDefault();
                              setSelectedVesselId(vessel.id);
                            }
                          }}
                          className={`group overflow-hidden rounded-2xl border transition-all ${
                            !fits
                              ? "cursor-not-allowed border-white/5 bg-white/[0.01] opacity-40"
                              : active
                              ? "cursor-pointer border-[#D4AF37] bg-[#D4AF37]/10 shadow-[0_0_32px_-12px_rgba(212,175,55,0.5)]"
                              : "cursor-pointer border-white/10 bg-[#0B1222]/80 hover:border-[#D4AF37]/45"
                          }`}
                        >
                          <div className="relative h-40 w-full overflow-hidden bg-[#0E1629]">
                            <img
                              src={vessel.imageUrl}
                              alt={vessel.name}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/20 to-transparent" />
                            <div className="absolute left-3 top-3 flex items-center gap-1.5">
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${getTierBadgeClasses(
                                  vessel.tier
                                )}`}
                              >
                                {vessel.tier}
                              </span>
                              {isRecommended && (
                                <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[10px] font-bold text-[#070B14]">
                                  Best Match
                                </span>
                              )}
                            </div>
                            {active && (
                              <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#D4AF37] text-[#070B14] shadow-lg">
                                <Check className="h-4 w-4 stroke-[3]" />
                              </span>
                            )}
                            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                              <div>
                                <p className="font-serif-luxury text-xl font-semibold text-white">
                                  {vessel.name}
                                </p>
                                <p className="text-[11px] text-slate-300">
                                  {vessel.lengthFt} ft • {vessel.cabins} Cabins • Crew of{" "}
                                  {vessel.crewCount}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="p-4">
                            <div className="flex items-center justify-between text-xs">
                              <span className="flex items-center gap-1 text-slate-300">
                                <Users className="h-3.5 w-3.5 text-[#D4AF37]" />
                                Up to {vessel.capacity} guests
                              </span>
                              <span className="font-semibold tabular-nums text-[#F2DA8B]">
                                {formatMoney(vessel.hourlyRate)}/hr
                              </span>
                            </div>

                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                              {vessel.description}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {vessel.features.slice(0, 3).map((feat) => (
                                <span
                                  key={feat}
                                  className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-300"
                                >
                                  {feat}
                                </span>
                              ))}
                            </div>

                            {!fits && (
                              <p className="mt-3 text-[11px] font-medium text-rose-300">
                                Requires {vessel.capacity} guests or fewer.
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Step Footer */}
                <div className="flex items-center justify-between border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="gold-gradient-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                  >
                    <span>Continue to Bespoke Add-Ons</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 3: BESPOKE ADD-ONS ================= */}
            {step === 3 && (
              <div className="animate-fade-up space-y-8">
                <div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-white sm:text-3xl">
                    3. Elevate Your Charter Experience
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Optional white-glove enhancements with instant transparent pricing.
                  </p>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  {clientConfig.addons.map((addon) => {
                    const Icon = getAddonIcon(addon.category);
                    const selected = selectedAddonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? "border-[#D4AF37] bg-[#D4AF37]/12 shadow-[0_0_24px_-12px_rgba(212,175,55,0.5)]"
                            : "border-white/10 bg-white/[0.02] hover:border-[#D4AF37]/40 hover:bg-white/[0.04]"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                selected
                                  ? "bg-[#D4AF37] text-[#070B14]"
                                  : "bg-white/5 text-[#D4AF37]"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex items-center gap-1.5">
                              {addon.popular && (
                                <span className="rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#F2DA8B]">
                                  Popular
                                </span>
                              )}
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                                  selected
                                    ? "border-[#D4AF37] bg-[#D4AF37] text-[#070B14]"
                                    : "border-white/25"
                                }`}
                              >
                                {selected && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                            </div>
                          </div>

                          <p className="mt-3 text-sm font-semibold text-white">{addon.name}</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {addon.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                          <span className="text-[11px] uppercase tracking-wider text-slate-500">
                            {addon.category}
                          </span>
                          <span className="text-sm font-semibold tabular-nums text-[#F2DA8B]">
                            + {formatMoney(addon.price)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Step Footer */}
                <div className="flex items-center justify-between border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="gold-gradient-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                  >
                    <span>Reveal Instant Estimate</span>
                    <Sparkles className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 4: INSTANT AI ESTIMATE & LEAD GATE ================= */}
            {step === 4 && !generatedQuote && (
              <div className="animate-fade-up space-y-7">
                {/* Immediate Price Hook */}
                <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#1A2438]/90 via-[#101829]/95 to-[#090F1D] p-6">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D4AF37]/15 blur-3xl" />
                  <div className="relative">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F2DA8B]">
                      <Sparkles className="h-3 w-3" />
                      Instant Deterministic Charter Estimate
                    </div>

                    <p className="font-serif-luxury mt-3 text-3xl font-bold tabular-nums text-white sm:text-4xl">
                      {formatPriceRange(liveEstimate)}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Based on {selectedVessel.name} ({durationHours} hrs ×{" "}
                      {formatMoney(selectedVessel.hourlyRate)})
                      {selectedAddons.length > 0
                        ? ` + ${selectedAddons.length} bespoke add-on(s) (${formatMoney(
                            liveEstimate.addonsTotal
                          )})`
                        : ""}{" "}
                      with ±10% seasonal & route flexibility.
                    </p>
                  </div>
                </div>

                {/* Lead Gate Form */}
                <form onSubmit={handleUnlockItinerary} className="space-y-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Unlock Full Bespoke AI Itinerary + Priority Availability</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">
                      Enter your details below to generate a personalized hour-by-hour luxury
                      voyage plan and lock priority captain availability on WhatsApp.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="client-fullname"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Full Name *
                      </label>
                      <input
                        id="client-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Alexander Sterling"
                        className="w-full rounded-xl border border-white/15 bg-[#080E1C] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="client-whatsapp"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        WhatsApp Number *
                      </label>
                      <input
                        id="client-whatsapp"
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="e.g. +971 50 123 4567"
                        className="w-full rounded-xl border border-white/15 bg-[#080E1C] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="client-requests"
                      className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300"
                    >
                      <span>Special Requests (Optional)</span>
                      <span className="text-[11px] text-[#D4AF37]/80">
                        EN • AR • FR • RU supported
                      </span>
                    </label>
                    <textarea
                      id="client-requests"
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder='e.g. "Surprise sunset proposal near Burj Al Arab with white roses" or type in Arabic, French, or Russian...'
                      className="w-full rounded-xl border border-white/15 bg-[#080E1C] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      disabled={isGenerating}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Edit Add-Ons
                    </button>

                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="gold-gradient-btn inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-75"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Crafting Your Bespoke AI Itinerary...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>Unlock Bespoke Itinerary & Priority Check</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ================= UNLOCKED AI ITINERARY RESULT ================= */}
            {step === 4 && generatedQuote && (
              <div
                dir={isArabicItinerary ? "rtl" : "ltr"}
                className="animate-fade-up space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        Priority Quote Unlocked • {generatedQuote.quoteId}
                      </p>
                      <h3 className="font-serif-luxury text-2xl font-semibold text-white sm:text-3xl">
                        {generatedQuote.itinerary.title}
                      </h3>
                    </div>
                  </div>

                  <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-xs font-medium text-[#F2DA8B]">
                    {generatedQuote.itinerary.language}
                  </span>
                </div>

                <p className="text-sm text-slate-300">{generatedQuote.itinerary.subtitle}</p>

                {/* Timeline Itinerary */}
                <div className="space-y-3.5">
                  {generatedQuote.itinerary.highlights.map((item, index) => (
                    <div
                      key={`${item.time}-${index}`}
                      className="flex gap-4 rounded-2xl border border-white/10 bg-[#0A1121]/90 p-4"
                    >
                      <div className="shrink-0">
                        <span className="inline-flex rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-2.5 py-1 text-xs font-bold tabular-nums text-[#F2DA8B]">
                          {item.time}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Concierge Note */}
                <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/5 p-4 text-xs leading-relaxed text-[#F3DFA2]">
                  <strong className="font-semibold">Concierge Desk Note: </strong>
                  {generatedQuote.itinerary.conciergeNote}
                </div>

                {/* Big Gold WhatsApp CTA */}
                <div dir="ltr" className="space-y-3 pt-2">
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-gradient-btn flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-center text-sm font-bold sm:text-base"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span>Confirm Availability on WhatsApp</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>

                  <div className="flex flex-col items-center justify-between gap-2 pt-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={onOpenAdminDemo}
                      className="text-xs font-medium text-[#E5C76B] underline-offset-4 hover:underline"
                    >
                      Demo Tip: View this qualified lead in Owner Dashboard →
                    </button>

                    <button
                      type="button"
                      onClick={handleResetQuote}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Create Another Estimate
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Charter Summary Card */}
        <aside className="min-w-0 lg:col-span-4">
          <div className="luxury-glass sticky top-24 rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Ship className="h-4 w-4 text-[#D4AF37]" />
                <h4 className="font-serif-luxury text-xl font-semibold text-white">
                  Charter Dossier
                </h4>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getTierBadgeClasses(
                  selectedVessel.tier
                )}`}
              >
                {selectedVessel.tier}
              </span>
            </div>

            {/* Selected Vessel Mini Preview */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0A101F]">
              <img
                src={selectedVessel.imageUrl}
                alt={selectedVessel.name}
                className="h-32 w-full object-cover"
              />
              <div className="p-3.5">
                <p className="font-serif-luxury text-lg font-semibold text-white">
                  {selectedVessel.name}
                </p>
                <p className="text-xs text-slate-400">
                  {selectedVessel.subtitle} • Up to {selectedVessel.capacity} guests
                </p>
              </div>
            </div>

            {/* Key Specs */}
            <dl className="mt-5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Occasion</dt>
                <dd className="font-medium text-white">{occasion}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Guests</dt>
                <dd className="font-medium tabular-nums text-white">{guests} Guests</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Date & Slot</dt>
                <dd className="font-medium text-white">
                  {date} • {timeSlot}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Duration</dt>
                <dd className="font-medium tabular-nums text-white">{durationHours} Hours</dd>
              </div>
            </dl>

            {/* Deterministic Price Breakdown */}
            <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">
                  Base Charter ({durationHours}h × {formatMoney(selectedVessel.hourlyRate)})
                </span>
                <span className="font-medium tabular-nums text-slate-200">
                  {formatMoney(liveEstimate.baseCharter)}
                </span>
              </div>

              {selectedAddons.map((addon) => (
                <div key={addon.id} className="flex items-center justify-between">
                  <span className="truncate pr-2 text-slate-400">{addon.shortLabel}</span>
                  <span className="shrink-0 font-medium tabular-nums text-slate-200">
                    + {formatMoney(addon.price)}
                  </span>
                </div>
              ))}

              <div className="mt-3 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-3.5">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#E5C76B]">
                  <span>Estimated Range (±10%)</span>
                  <Anchor className="h-3.5 w-3.5" />
                </div>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">
                  {formatPriceRange(liveEstimate)}
                </p>
                <p className="mt-1 text-[11px] text-slate-300">
                  Includes Captain, Crew, Fuel, Ice, Water & Plush Towels.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
