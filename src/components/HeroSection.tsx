"use client";

import { ArrowRight, Clock, Globe2, ShieldCheck, Sparkles, Star } from "lucide-react";
import { clientConfig } from "@/config/clientConfig";
import { formatMoney } from "@/lib/pricing";

interface HeroSectionProps {
  onStartQuote: () => void;
}

export function HeroSection({ onStartQuote }: HeroSectionProps) {
  const startingRate = Math.min(...clientConfig.fleet.map((v) => v.hourlyRate));
  const maxCapacity = Math.max(...clientConfig.fleet.map((v) => v.capacity));

  return (
    <section className="relative overflow-hidden border-b border-[#D4AF37]/10">
      {/* Atmospheric Maritime Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity"
          style={{
            backgroundImage: `url('${clientConfig.fleet[2]?.imageUrl ?? clientConfig.fleet[0]?.imageUrl}')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B14]/75 via-[#070B14]/88 to-[#070B14]" />
        <div className="absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[#D4AF37]/10 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Top Luxury Badge */}
          <div className="mb-6 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-[#D4AF37]/30 bg-[#0F172A]/80 px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-[#E8CD78] backdrop-blur-md sm:px-4 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
            <span>{clientConfig.location}</span>
            <span className="text-[#D4AF37]/40">•</span>
            <span className="text-slate-300">24/7 AI Charter Concierge</span>
          </div>

          {/* Editorial Headline */}
          <h1 className="font-serif-luxury text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-[64px]">
            Command the Horizon in{" "}
            <span className="gold-text-gradient italic font-medium">
              Private Superyacht
            </span>{" "}
            Luxury
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {clientConfig.tagline}. Select your occasion, guest count, and curated onboard
            experiences to unlock a bespoke sea itinerary and transparent charter estimate.
          </p>

          {/* Primary CTA */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              type="button"
              onClick={onStartQuote}
              className="gold-gradient-btn group inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-semibold tracking-wide sm:w-auto sm:gap-2.5 sm:px-9 sm:py-4 sm:text-base"
            >
              <span>Get Your Instant Charter Estimate in 30 Seconds</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>

          {/* Luxury Trust Strip */}
          <div className="mt-10 grid grid-cols-2 gap-3 border-t border-white/10 pt-8 text-left sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#D4AF37]">
                <Clock className="h-3.5 w-3.5" />
                <span>Instant Pricing</span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                From {formatMoney(startingRate)}/hr • No hidden fees
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#D4AF37]">
                <Star className="h-3.5 w-3.5" />
                <span>Curated Fleet</span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                {clientConfig.fleet.length} Private Yachts • Up to {maxCapacity} guests
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#D4AF37]">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Multilingual AI</span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                English, Arabic, French & Russian
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#D4AF37]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Priority Berth</span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Direct WhatsApp Captain Confirmation
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
