"use client";

import { useEffect, useMemo, useState } from "react";
import { navigate, useRoute } from "../router";
import { api } from "../api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loading, EmptyState, PageHeader, StatusBadge, formatTanggalPendek } from "../ui-bits";
import { Search, ClipboardList, Plus, Building2 } from "lucide-react";

type Booking = any;

const TABS = [
  { value: "semua", label: "Semua" },
  { value: "berjalan", label: "Berjalan" },
  { value: "disetujui", label: "Disetujui" },
  { value: "selesai", label: "Selesai" },
  { value: "ditolak_dibatalkan", label: "Ditolak / Dibatalkan" },
];

export function PengajuanSaya() {
  const route = useRoute();
  const [tab, setTab] = useState(route.query.get("status") || "semua");
  const [q, setQ] = useState("");
  const [all, setAll] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const d = await api<{ bookings: Booking[] }>("/api/booking?status=semua");
        setAll(d.bookings);
      } catch (e: any) {
        toast.error(e.message || "Gagal memuat daftar pengajuan.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return all.filter((b) => {
      if (qq) {
        const inJudul = b.judulKegiatan?.toLowerCase().includes(qq);
        const inKode = b.kodeBooking?.toLowerCase().includes(qq);
        if (!inJudul && !inKode) return false;
      }
      if (tab === "semua") return true;
      if (tab === "berjalan")
        return ["menunggu_kemahasiswaan", "menunggu_ga", "disetujui", "berlangsung"].includes(
          b.status,
        );
      if (tab === "ditolak_dibatalkan")
        return ["ditolak", "dibatalkan"].includes(b.status);
      return b.status === tab;
    });
  }, [all, q, tab]);

  return (
    <div>
      <PageHeader
        title="Pengajuan Saya"
        description="Lacak semua peminjaman yang Anda ajukan."
        action={
          <Button
            onClick={() => navigate("/ajukan")}
            className="h-11 px-5 rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1.5" /> Ajukan
          </Button>
        }
      />

      <div className="space-y-3 mb-5">
        <div className="flex gap-2 overflow-x-auto roomie-scroll pb-1">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`px-4 h-10 rounded-full text-sm font-medium whitespace-nowrap border transition-all cursor-pointer ${
                tab === t.value
                  ? "bg-[#081B33] text-white border-[#081B33] shadow-xs"
                  : "bg-card text-foreground/80 border-border hover:border-[#0E6BA8]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari kode atau judul..."
            className="pl-10 h-11 rounded-full bg-card"
          />
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState
          mascot="search"
          title="Belum ada pengajuan"
          description="Ajukan peminjaman ruang untuk melihat dan melacaknya di sini."
          action={
            <Button
              onClick={() => navigate("/ruang")}
              className="rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white h-11 px-6 cursor-pointer"
            >
              Pilih Ruang
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((b) => (
            <li
              key={b.id}
              onClick={() => navigate(`/pengajuan/${b.id}`)}
              className="roomie-card p-4 sm:p-5 hover:shadow-md hover:border-[#0E6BA8]/40 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">
                    {b.kodeBooking}
                  </p>
                  <p className="font-semibold truncate mt-0.5">{b.judulKegiatan}</p>
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5 flex-wrap">
                    <Building2 className="h-3.5 w-3.5" />
                    {b.resource?.nama}
                    <span className="opacity-40">·</span>
                    {formatTanggalPendek(b.tanggal)} {b.jamMulai}–{b.jamSelesai}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
