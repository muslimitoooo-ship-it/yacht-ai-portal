"use client";

import { Anchor, Compass, LayoutDashboard, MapPin } from "lucide-react";
import { clientConfig } from "@/config/clientConfig";

export type PortalMode = "client" | "admin";

interface TopNavProps {
  mode: PortalMode;
  onModeChange: (mode: PortalMode) => void;
  hotLeadsCount: number;
  hasNewLiveLead?: boolean;
}

export function TopNav({
  mode,
  onModeChange,
  hotLeadsCount,
  hasNewLiveLead = false,
}: TopNavProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 w-full border-b border-[#D4AF37]/15 bg-[#070B14]/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Brand Identity from clientConfig.ts */}
        <button
          type="button"
          onClick={() => onModeChange("client")}
          className="group flex min-w-0 flex-1 items-center gap-2 text-left focus:outline-none sm:gap-3"
        >
          {clientConfig.logoUrl ? (
            <img
              src={clientConfig.logoUrl}
              alt={clientConfig.companyName}
              className="h-8 w-auto shrink-0 rounded-lg object-contain sm:h-10"
            />
          ) : (
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/45 bg-gradient-to-br from-[#172136] via-[#0C1324] to-[#070B14] shadow-[0_0_24px_-8px_rgba(212,175,55,0.5)] transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10 sm:rounded-xl">
              <span className="font-serif-luxury text-sm font-semibold tracking-wider text-[#E8CD78] sm:text-lg">
                {clientConfig.shortMonogram}
              </span>
              <Anchor className="absolute -bottom-1 -right-1 h-2.5 w-2.5 text-[#D4AF37]/80 sm:h-3 sm:w-3" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="font-serif-luxury truncate text-[15px] font-semibold leading-tight tracking-wide text-white sm:text-xl">
              {clientConfig.companyName}
            </p>
            <p className="hidden items-center gap-1 text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]/80 sm:flex">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{clientConfig.location}</span>
            </p>
          </div>
        </button>

        {/* Discreet Top-Right Mode Switcher Pill */}
        <div
          role="tablist"
          aria-label="Portal View Switcher"
          className="inline-flex shrink-0 items-center rounded-full border border-[#D4AF37]/25 bg-[#0D1424]/90 p-0.5 shadow-inner sm:p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "client"}
            onClick={() => onModeChange("client")}
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-all sm:gap-1.5 sm:px-4 sm:text-xs ${
              mode === "client"
                ? "bg-gradient-to-r from-[#E5C76B] to-[#C89F2B] text-[#070B14] shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Compass className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            <span>Client View</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "admin"}
            onClick={() => onModeChange("admin")}
            className={`relative flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-all sm:gap-1.5 sm:px-4 sm:text-xs ${
              mode === "admin"
                ? "bg-gradient-to-r from-[#E5C76B] to-[#C89F2B] text-[#070B14] shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Owner Dashboard</span>
            <span className="sm:hidden">Admin</span>
            {hotLeadsCount > 0 && (
              <span
                className={`ml-0.5 inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                  mode === "admin"
                    ? "bg-[#070B14] text-[#E5C76B]"
                    : "bg-[#D4AF37]/20 text-[#E5C76B]"
                }`}
              >
                {hotLeadsCount}
              </span>
            )}
            {hasNewLiveLead && mode === "client" && (
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
