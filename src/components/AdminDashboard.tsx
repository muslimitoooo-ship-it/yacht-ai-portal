"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Flame,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  Ship,
  Snowflake,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { clientConfig } from "@/config/clientConfig";
import { buildWhatsAppUrl, formatMoney, formatPriceRange } from "@/lib/pricing";
import type { LeadRecord, LeadScore, LeadStatus } from "@/types/charter";

interface AdminDashboardProps {
  leads: LeadRecord[];
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onResetDemo: () => void;
  onSwitchToClient: () => void;
}

function getScoreMeta(score: LeadScore) {
  switch (score) {
    case "HOT":
      return {
        label: "🔥 HOT VIP",
        shortLabel: "HOT",
        badgeClass:
          "border-amber-400/50 bg-gradient-to-r from-amber-500/20 to-rose-500/20 text-amber-200",
        dotClass: "bg-amber-400",
        icon: Flame,
      };
    case "WARM":
      return {
        label: "🟡 WARM",
        shortLabel: "WARM",
        badgeClass: "border-yellow-400/40 bg-yellow-400/12 text-yellow-200",
        dotClass: "bg-yellow-300",
        icon: Zap,
      };
    default:
      return {
        label: "❄️ COLD",
        shortLabel: "COLD",
        badgeClass: "border-sky-400/35 bg-sky-400/10 text-sky-200",
        dotClass: "bg-sky-300",
        icon: Snowflake,
      };
  }
}

function getStatusClasses(status: LeadStatus): string {
  switch (status) {
    case "Confirmed":
      return "border-emerald-400/40 bg-emerald-500/15 text-emerald-200";
    case "Contacted":
      return "border-sky-400/40 bg-sky-500/15 text-sky-200";
    default:
      return "border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#F2DA8B]";
  }
}

function formatRelativeTime(isoDate: string): string {
  const diffMin = Math.max(0, Math.round((Date.now() - new Date(isoDate).getTime()) / 60_000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

export function AdminDashboard({
  leads,
  onUpdateStatus,
  onResetDemo,
  onSwitchToClient,
}: AdminDashboardProps) {
  const [scoreFilter, setScoreFilter] = useState<"ALL" | LeadScore>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(leads[0]?.id ?? null);
  const [userClosedDrawer, setUserClosedDrawer] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!userClosedDrawer && !selectedLeadId && leads.length > 0) {
      setSelectedLeadId(leads[0].id);
    }
  }, [leads, selectedLeadId, userClosedDrawer]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  // Sync editable WhatsApp draft whenever a different lead is opened
  useEffect(() => {
    if (selectedLead) {
      setDraftMessage(selectedLead.qualification.suggestedWhatsAppReply);
    }
  }, [selectedLead]);

  // Dynamic KPIs
  const totalPipelineValue = useMemo(
    () => leads.reduce((sum, l) => sum + (l.priceEstimate?.exactTotal ?? 0), 0),
    [leads]
  );

  const hotLeads = useMemo(
    () => leads.filter((l) => l.qualification.score === "HOT"),
    [leads]
  );

  const hotPipelineShare = useMemo(() => {
    if (totalPipelineValue === 0) return 0;
    const hotValue = hotLeads.reduce((sum, l) => sum + l.priceEstimate.exactTotal, 0);
    return Math.round((hotValue / totalPipelineValue) * 100);
  }, [hotLeads, totalPipelineValue]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (scoreFilter !== "ALL" && lead.qualification.score !== scoreFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lead.fullName.toLowerCase().includes(q) ||
        lead.quoteId.toLowerCase().includes(q) ||
        lead.vesselName.toLowerCase().includes(q) ||
        lead.occasion.toLowerCase().includes(q)
      );
    });
  }, [leads, scoreFilter, searchQuery]);

  const handleCopyMessage = async () => {
    if (!selectedLead || !draftMessage) return;
    try {
      await navigator.clipboard.writeText(draftMessage);
      setCopiedId(selectedLead.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback copy for restricted clipboards
      const textarea = document.createElement("textarea");
      textarea.value = draftMessage;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedId(selectedLead.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Dashboard Top Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Owner Intelligence Dashboard • Live Sync
          </div>
          <h1 className="font-serif-luxury mt-2 text-3xl font-semibold text-white sm:text-4xl">
            {clientConfig.companyName} — Charter Pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Every client quote is deterministically priced, AI-qualified, and paired with a
            1-click personalized WhatsApp close script.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSwitchToClient}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-2 text-xs font-semibold text-[#F2DA8B] transition-colors hover:bg-[#D4AF37]/20"
          >
            <span>+ Submit Test Quote</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="luxury-glass luxury-glass-hover rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Pipeline Value
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="font-serif-luxury mt-3 text-3xl font-bold tabular-nums text-white">
            {formatMoney(totalPipelineValue)}
          </p>
          <p className="mt-1 text-xs text-emerald-300">
            Across {leads.length} qualified inquiries
          </p>
        </div>

        <div className="luxury-glass luxury-glass-hover rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Hot VIP Leads
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <p className="font-serif-luxury mt-3 text-3xl font-bold tabular-nums text-white">
            {hotLeads.length}{" "}
            <span className="font-sans text-sm font-medium text-amber-300">Ready to Close</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {hotPipelineShare}% of total pipeline revenue
          </p>
        </div>

        <div className="luxury-glass luxury-glass-hover rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Avg. Response Time
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="font-serif-luxury mt-3 text-3xl font-bold text-white">&lt; 10 sec</p>
          <p className="mt-1 text-xs text-slate-400">vs. 4.2 hr industry WhatsApp average</p>
        </div>

        <div className="luxury-glass luxury-glass-hover rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Conversion Boost
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="font-serif-luxury mt-3 text-3xl font-bold text-emerald-300">+38%</p>
          <p className="mt-1 text-xs text-slate-400">
            Instant estimate + multilingual AI itinerary
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "HOT", "WARM", "COLD"] as const).map((tab) => {
            const count =
              tab === "ALL"
                ? leads.length
                : leads.filter((l) => l.qualification.score === tab).length;
            const active = scoreFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setScoreFilter(tab)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#F5DF98]"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-white"
                }`}
              >
                {tab === "ALL"
                  ? "All Leads"
                  : tab === "HOT"
                  ? "🔥 HOT VIP"
                  : tab === "WARM"
                  ? "🟡 WARM"
                  : "❄️ COLD"}{" "}
                <span className="ml-1 opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client, quote ID, yacht..."
            className="w-full rounded-full border border-white/15 bg-[#0A101F] py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
          />
        </div>
      </div>

      {/* Main Content Split: Leads Table + Detail Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Leads Table */}
        <div className={selectedLead ? "min-w-0 lg:col-span-7" : "min-w-0 lg:col-span-12"}>
          <div className="luxury-glass overflow-hidden rounded-3xl">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3.5 font-semibold">Client & Quote</th>
                    <th className="px-4 py-3.5 font-semibold">Charter Details</th>
                    <th className="px-4 py-3.5 font-semibold">Est. Value</th>
                    <th className="px-4 py-3.5 font-semibold">AI Score</th>
                    <th className="px-4 py-3.5 font-semibold text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {filteredLeads.map((lead) => {
                    const scoreMeta = getScoreMeta(lead.qualification.score);
                    const isSelected = selectedLead?.id === lead.id;

                    return (
                      <tr
                        key={lead.id}
                        onClick={() => {
                          setUserClosedDrawer(false);
                          setSelectedLeadId(lead.id);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#D4AF37]/10"
                            : "hover:bg-white/[0.03]"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-white">{lead.fullName}</p>
                            {lead.source === "Live Portal" && (
                              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                LIVE
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                            <span className="font-mono text-[#D4AF37]/90">{lead.quoteId}</span>
                            <span>•</span>
                            <span>{formatRelativeTime(lead.createdAt)}</span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-xs font-medium text-slate-200">{lead.vesselName}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {lead.occasion} • {lead.guests} guests • {lead.durationHours}h
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-semibold tabular-nums text-[#F2DA8B]">
                            {formatMoney(lead.priceEstimate.exactTotal)}
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${getStatusClasses(
                              lead.status
                            )}`}
                          >
                            {lead.status}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${scoreMeta.badgeClass}`}
                          >
                            {scoreMeta.label}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-right">
                          <span
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                              isSelected
                                ? "border-[#D4AF37] bg-[#D4AF37] text-[#070B14]"
                                : "border-white/10 text-slate-400"
                            }`}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredLeads.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-400">
                        No charter leads match this filter yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Lead Detail Drawer / Inspector Panel */}
        {selectedLead && (
          <aside className="min-w-0 lg:col-span-5">
            <div className="luxury-glass animate-fade-up sticky top-24 rounded-3xl p-5 sm:p-6">
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        getScoreMeta(selectedLead.qualification.score).badgeClass
                      }`}
                    >
                      {getScoreMeta(selectedLead.qualification.score).label}
                    </span>
                    <span className="font-mono text-xs text-[#D4AF37]">
                      {selectedLead.quoteId}
                    </span>
                    {selectedLead.source === "Live Portal" && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        NEW LIVE LEAD
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif-luxury mt-2 text-2xl font-semibold text-white">
                    {selectedLead.fullName}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-300">
                    <Phone className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>{selectedLead.whatsapp}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setUserClosedDrawer(true);
                    setSelectedLeadId(null);
                  }}
                  aria-label="Close lead details"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Pipeline Status Toggle */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Deal Stage
                </span>
                <div className="flex gap-1.5">
                  {(["New", "Contacted", "Confirmed"] as LeadStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateStatus(selectedLead.id, st)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-all ${
                        selectedLead.status === st
                          ? getStatusClasses(st)
                          : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Qualification Reasoning */}
              <div className="mt-5 rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#162036] to-[#0B1222] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F2DA8B]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI Lead Intelligence</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-200">
                  {selectedLead.qualification.aiSummary}
                </p>
                <p className="mt-2 border-t border-white/10 pt-2 text-[11px] leading-relaxed text-slate-400">
                  <strong className="text-slate-300">Qualification Signal: </strong>
                  {selectedLead.qualification.reasoning}
                </p>
              </div>

              {/* Charter Breakdown Grid */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Ship className="h-3 w-3 text-[#D4AF37]" />
                    Vessel
                  </p>
                  <p className="mt-1 font-semibold text-white">{selectedLead.vesselName}</p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Wallet className="h-3 w-3 text-[#D4AF37]" />
                    Estimated Value
                  </p>
                  <p className="mt-1 font-semibold tabular-nums text-[#F2DA8B]">
                    {formatMoney(selectedLead.priceEstimate.exactTotal)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Range: {formatPriceRange(selectedLead.priceEstimate)}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Calendar className="h-3 w-3 text-[#D4AF37]" />
                    Date & Timing
                  </p>
                  <p className="mt-1 font-semibold text-white">{selectedLead.date}</p>
                  <p className="text-[10px] text-slate-400">
                    {selectedLead.timeSlot} • {selectedLead.durationHours} hrs
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Users className="h-3 w-3 text-[#D4AF37]" />
                    Party & Occasion
                  </p>
                  <p className="mt-1 font-semibold text-white">{selectedLead.guests} Guests</p>
                  <p className="text-[10px] text-slate-400">{selectedLead.occasion}</p>
                </div>
              </div>

              {/* Add-Ons & Client Special Request */}
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Selected Bespoke Add-Ons
                  </p>
                  {selectedLead.addonNames.length > 0 ? (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {selectedLead.addonNames.map((name) => (
                        <span
                          key={name}
                          className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2 py-0.5 text-[11px] text-[#F2DA8B]"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-slate-400">Standard Charter Package (No extras)</p>
                  )}
                </div>

                {selectedLead.specialRequests && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Client Special Request
                    </p>
                    <p className="mt-1 italic leading-relaxed text-slate-200">
                      &ldquo;{selectedLead.specialRequests}&rdquo;
                    </p>
                  </div>
                )}
              </div>

              {/* AI-Drafted Personalized WhatsApp Follow-Up */}
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="ai-whatsapp-draft"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#F2DA8B]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    AI-Drafted WhatsApp Follow-Up
                  </label>
                  <span className="text-[10px] text-slate-400">Editable before sending</span>
                </div>

                <textarea
                  id="ai-whatsapp-draft"
                  rows={4}
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  className="w-full rounded-2xl border border-[#D4AF37]/25 bg-[#080E1C] p-3 text-xs leading-relaxed text-slate-200 focus:border-[#D4AF37] focus:outline-none"
                />

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={buildWhatsAppUrl(selectedLead.whatsapp, draftMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (selectedLead.status === "New") {
                        onUpdateStatus(selectedLead.id, "Contacted");
                      }
                    }}
                    className="gold-gradient-btn flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Send via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleCopyMessage()}
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-white transition-colors hover:border-[#D4AF37]/50 hover:bg-white/[0.08]"
                  >
                    {copiedId === selectedLead.id ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        <span className="text-emerald-300">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#D4AF37]" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
