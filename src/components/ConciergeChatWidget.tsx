"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { clientConfig } from "@/config/clientConfig";
import type { ChatMessage } from "@/types/charter";

interface ConciergeChatWidgetProps {
  onJumpToBuilder: () => void;
}

const QUICK_PROMPTS = [
  "Where do yachts depart from?",
  "What is included in every charter?",
  "Can we bring food & drinks?",
  "What is the dress code?",
];

function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function ConciergeChatWidget({ onJumpToBuilder }: ConciergeChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      role: "assistant",
      content: `Welcome to ${clientConfig.companyName}. I'm your private AI Concierge—ask me anything in English, العربية, Français, or Русский about our fleet, berth location, catering, or pricing.`,
      timestamp: new Date().toISOString(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await response.json()) as { reply?: string };
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content:
          data.reply ||
          `I'd be delighted to help you plan your voyage from ${clientConfig.location}. Try our 30-second Quote Builder for an instant price estimate!`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: `Our concierge desk is available 24/7 at ${clientConfig.location}. Please try your question again or complete the Instant Quote Builder for immediate pricing.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {/* Expanded Chat Panel */}
      {isOpen && (
        <div className="animate-fade-up mb-3 flex h-[520px] max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-[#0A101E]/95 shadow-[0_24px_80px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:w-[395px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#D4AF37]/20 bg-gradient-to-r from-[#131D33] to-[#0B1222] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#F2DA8B]">
                <Sparkles className="h-4 w-4" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1222] bg-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">AI Yacht Concierge</p>
                <p className="text-[11px] text-[#D4AF37]/85">EN • العربية • FR • RU</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Concierge chat"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => {
              const rtl = isArabicText(msg.content);
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    dir={rtl ? "rtl" : "ltr"}
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isUser
                        ? "rounded-br-sm bg-gradient-to-br from-[#E5C76B] to-[#C29A29] font-medium text-[#070B14]"
                        : "rounded-bl-sm border border-white/10 bg-[#121B2E] text-slate-200"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#121B2E] px-3.5 py-2.5 text-xs text-slate-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D4AF37]" />
                  <span>Concierge is typing...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          {messages.length <= 2 && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-white/5 px-3 py-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="shrink-0 rounded-full border border-[#D4AF37]/25 bg-[#D4AF37]/8 px-3 py-1 text-[11px] text-[#F2DA8B] transition-colors hover:bg-[#D4AF37]/20"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Quote Nudge Bar */}
          <div className="flex items-center justify-between border-t border-white/5 bg-[#0C1324] px-3.5 py-2">
            <span className="text-[11px] text-slate-400">Want an instant exact price?</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onJumpToBuilder();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E5C76B] hover:underline"
            >
              <span>Open Quote Builder</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#080E1B] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, العربية, FR, or RU..."
              className="flex-1 rounded-xl border border-white/10 bg-[#10182A] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="gold-gradient-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="gold-gradient-btn group ml-auto flex items-center gap-2.5 rounded-full px-5 py-3.5 text-xs font-bold tracking-wide shadow-2xl sm:text-sm"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#070B14] opacity-50" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#070B14]" />
        </span>
        <MessageSquare className="h-4 w-4" />
        <span>{isOpen ? "Hide Concierge" : "Ask Our AI Concierge"}</span>
      </button>
    </div>
  );
}
