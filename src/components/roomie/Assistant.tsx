"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "./auth";
import { navigate } from "./router";
import { api } from "./api";
import { Mascot } from "./ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Send, Sparkles, ArrowRight } from "lucide-react";

type Msg = {
  id: string;
  role: "user" | "romi";
  text: string;
  actions?: { label: string; to: string }[];
  suggestions?: string[];
};

const QUICK_PROMPTS: Record<string, string[]> = {
  peminjam: [
    "Ruang apa saja yang tersedia?",
    "Cari ruang kapasitas 50 orang",
    "Kapan paling cepat bisa pinjam?",
    "Cek status pengajuan saya",
  ],
  kemahasiswaan: [
    "Ada berapa antrean menunggu?",
    "Ruang apa saja yang tersedia?",
    "Syarat pinjam ruang",
  ],
  ga: [
    "Ada berapa antrean menunggu?",
    "Aturan di luar jam kerja",
    "Ruang apa saja yang tersedia?",
  ],
  satpam: [
    "Jadwal ruang hari ini",
    "Ruang apa saja yang tersedia?",
  ],
  admin: [
    "Ruang apa saja yang tersedia?",
    "Syarat pinjam ruang",
  ],
};

export function Assistant() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user && messages.length === 0) {
      const chips = QUICK_PROMPTS[user.roleNama] ?? QUICK_PROMPTS.peminjam;
      setMessages([
        {
          id: "welcome",
          role: "romi",
          text: `Hai ${user.nama.split(" ")[0]}! Aku Romi 👋\nMau tanya jadwal ruang kosong, kapasitas, syarat pengajuan, atau status booking? Ketik atau pilih topik di bawah ya!`,
          suggestions: chips,
        },
      ]);
    }
  }, [user, messages.length]);

  useEffect(() => {
    if (open) {
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }, [messages, open]);

  if (!user) return null;

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    const userMsg: Msg = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setBusy(true);
    try {
      const res = await api<{
        reply: string;
        actions?: { label: string; to: string }[];
        suggestions?: string[];
      }>("/api/asisten", {
        method: "POST",
        body: { message: q },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `r-${Date.now()}`,
          role: "romi",
          text: res.reply,
          actions: res.actions,
          suggestions: res.suggestions,
        },
      ]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "romi",
          text: e.message || "Maaf, Romi sedang kesulitan memproses pertanyaanmu.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Floating Trigger Button — positioned cleanly above mobile bottom nav */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka Asisten AI Romi"
        className="no-print fixed bottom-20 md:bottom-6 right-4 z-40 inline-flex items-center gap-2.5 h-12 pl-2 pr-4 rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white shadow-[0_8px_24px_rgba(8,27,51,0.28)] border border-white/15 transition-transform active:scale-95 cursor-pointer"
      >
        <span className="h-9 w-9 rounded-full bg-[#E8F3FF] grid place-items-center overflow-hidden shrink-0">
          <img
            src="/mascot/romi-welcome.webp"
            alt="Romi AI"
            className="h-8 w-8 object-contain"
          />
        </span>
        <span className="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#F5B942]" />
          Tanya Romi
        </span>
      </button>

      {/* Assistant Chat Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md p-0 flex flex-col bg-[#F3F7FC]"
        >
          <SheetHeader className="px-4 py-3.5 bg-card border-b border-border flex-row items-center gap-3 space-y-0">
            <div className="h-11 w-11 rounded-2xl bg-[#E8F3FF] grid place-items-center shrink-0">
              <Mascot pose="welcome" size="sm" animate={false} className="!h-10 !w-10" />
            </div>
            <div className="text-left min-w-0 flex-1">
              <SheetTitle className="text-base font-bold flex items-center gap-1.5">
                Asisten Romi
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Online
                </span>
              </SheetTitle>
              <SheetDescription className="text-xs truncate">
                Bantu cek jadwal ruang, syarat, & status pengajuan
              </SheetDescription>
            </div>
          </SheetHeader>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto roomie-scroll p-4 space-y-3.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#081B33] text-white rounded-br-xs"
                      : "bg-card border border-border text-foreground rounded-bl-xs shadow-2xs"
                  }`}
                >
                  {m.text}
                </div>

                {m.actions && m.actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {m.actions.map((a) => (
                      <button
                        key={a.label + a.to}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(a.to);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#E8F3FF] text-[#0B4F8A] hover:bg-[#D5E9FF] border border-[#BFDBFE] transition-colors cursor-pointer"
                      >
                        {a.label} <ArrowRight className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                )}

                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busy}
                        onClick={() => ask(s)}
                        className="text-xs px-3 py-1.5 rounded-full bg-white border border-border hover:border-[#0E6BA8] text-foreground/85 transition-colors cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {busy && (
              <div className="flex items-start">
                <div className="bg-card border border-border rounded-2xl rounded-bl-xs px-3.5 py-2 text-xs text-muted-foreground">
                  Romi sedang mengecek data ruang...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="p-3 bg-card border-t border-border flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya jadwal, kapasitas, syarat..."
              className="h-11 rounded-full bg-[#F3F7FC]"
              disabled={busy}
            />
            <Button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Kirim pertanyaan"
              className="h-11 w-11 rounded-full p-0 bg-[#081B33] hover:bg-[#0F3460] text-white shrink-0 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
