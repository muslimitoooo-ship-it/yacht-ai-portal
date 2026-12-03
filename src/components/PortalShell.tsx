"use client";

import { useCallback, useEffect, useState } from "react";
import { Anchor, MapPin, ShieldCheck } from "lucide-react";
import { clientConfig } from "@/config/clientConfig";
import { AdminDashboard } from "@/components/AdminDashboard";
import { ConciergeChatWidget } from "@/components/ConciergeChatWidget";
import { HeroSection } from "@/components/HeroSection";
import { QuoteBuilder } from "@/components/QuoteBuilder";
import { TopNav, type PortalMode } from "@/components/TopNav";
import { LEADS_UPDATED_EVENT, leadStorage } from "@/lib/storage";
import type { LeadRecord, LeadStatus } from "@/types/charter";

interface PortalShellProps {
  initialMode?: PortalMode;
}

export function PortalShell({ initialMode = "client" }: PortalShellProps) {
  const [mode, setMode] = useState<PortalMode>(initialMode);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [hasNewLiveLead, setHasNewLiveLead] = useState(false);

  const loadLeads = useCallback(() => {
    setLeads(leadStorage.getLeads());
  }, []);

  useEffect(() => {
    loadLeads();
    const handleSync = () => loadLeads();
    window.addEventListener(LEADS_UPDATED_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(LEADS_UPDATED_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [loadLeads]);

  const handleLeadCreated = (lead: LeadRecord) => {
    const updated = leadStorage.addLead(lead);
    setLeads(updated);
    setHasNewLiveLead(true);
  };

  const handleUpdateStatus = (leadId: string, status: LeadStatus) => {
    const updated = leadStorage.updateLeadStatus(leadId, status);
    setLeads(updated);
  };

  const handleResetDemo = () => {
    const reset = leadStorage.resetDemoLeads();
    setLeads(reset);
    setHasNewLiveLead(false);
  };

  const handleModeChange = (nextMode: PortalMode) => {
    setMode(nextMode);
    if (nextMode === "admin") {
      setHasNewLiveLead(false);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToBuilder = () => {
    if (mode !== "client") {
      setMode("client");
      setTimeout(() => {
        document.getElementById("quote-builder")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return;
    }
    document.getElementById("quote-builder")?.scrollIntoView({ behavior: "smooth" });
  };

  const hotLeadsCount = leads.filter((l) => l.qualification.score === "HOT").length;

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden">
      <TopNav
        mode={mode}
        onModeChange={handleModeChange}
        hotLeadsCount={hotLeadsCount}
        hasNewLiveLead={hasNewLiveLead}
      />

      <div className="w-full flex-1 pt-[58px] sm:pt-[69px]">
        {mode === "client" ? (
          <>
            <HeroSection onStartQuote={scrollToBuilder} />
            <QuoteBuilder
              onLeadCreated={handleLeadCreated}
              onOpenAdminDemo={() => handleModeChange("admin")}
            />

            {/* Luxury Footer with safe bottom padding so mobile floating CTA never overlaps */}
            <footer className="mt-12 border-t border-[#D4AF37]/15 bg-[#050810] pb-24 sm:pb-0">
              <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
                <div>
                  <div className="flex items-center gap-2">
                    <Anchor className="h-4 w-4 text-[#D4AF37]" />
                    <span className="font-serif-luxury text-lg font-semibold text-white">
                      {clientConfig.companyName}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-[#D4AF37]/80" />
                    <span>{clientConfig.marinaAddress}</span>
                  </p>
                </div>

                <div className="flex flex-col items-start gap-1 text-xs text-slate-400 sm:items-end">
                  <p className="flex items-center gap-1.5 text-slate-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>{clientConfig.operatingHours}</span>
                  </p>
                  <p>AI Luxury Charter & Concierge Quote Portal • Deterministic Pricing Engine</p>
                </div>
              </div>
            </footer>

            <ConciergeChatWidget onJumpToBuilder={scrollToBuilder} />
          </>
        ) : (
          <AdminDashboard
            leads={leads}
            onUpdateStatus={handleUpdateStatus}
            onResetDemo={handleResetDemo}
            onSwitchToClient={() => handleModeChange("client")}
          />
        )}
      </div>
    </div>
  );
}
