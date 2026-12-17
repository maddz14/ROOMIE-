"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../auth";
import { navigate } from "../router";
import { api } from "../api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  StatusBadge,
  Loading,
  EmptyState,
  Mascot,
  formatTanggalPendek,
} from "../ui-bits";
import {
  CalendarPlus,
  Hourglass,
  CheckCircle2,
  History,
  ShieldCheck,
  Moon,
  ArrowRight,
  Building2,
  ClipboardList,
  CalendarDays,
  Settings2,
  BarChart3,
} from "lucide-react";

type Booking = any;

function getWibInfo() {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(now);
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const h = Number(hourStr);
  const sapaan =
    h < 11
      ? "Selamat pagi"
      : h < 15
        ? "Selamat siang"
        : h < 18
          ? "Selamat sore"
          : "Selamat malam";
  const tanggalTeks = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  return { ymd, bulanIni: ymd.slice(0, 7), sapaan, tanggalTeks };
}

export function Beranda() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [mine, setMine] = useState<Booking[]>([]);
  const [persetujuan, setPersetujuan] = useState<Booking[]>([]);
  const [ringkasan, setRingkasan] = useState<any>(null);
  const [perRuang, setPerRuang] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        if (user?.roleNama === "peminjam") {
          const d = await api<{ bookings: Booking[] }>("/api/booking?status=semua");
          setMine(d.bookings);
        } else if (
          user?.roleNama === "kemahasiswaan" ||
          user?.roleNama === "ga"
        ) {
          const [p, r] = await Promise.all([
            api<{ bookings: Booking[] }>("/api/persetujuan?tab=menunggu"),
            api<any>("/api/laporan/ringkasan"),
          ]);
          setPersetujuan(p.bookings);
          setRingkasan(r.ringkasan);
          setPerRuang(r.perRuang.slice(0, 5));
        } else if (user?.roleNama === "admin") {
          const r = await api<any>("/api/laporan/ringkasan");
          setRingkasan(r.ringkasan);
          setPerRuang(r.perRuang.slice(0, 5));
        }
      } catch (e: any) {
        toast.error(e.message || "Gagal memuat data beranda.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.roleNama]);

  if (!user) return null;
  if (loading) return <Loading />;

  const { ymd, bulanIni, sapaan, tanggalTeks } = getWibInfo();
  const namaDepan = user.nama.split(" ")[0];

  // ==================== MODE PEMINJAM (HP-First Spotlight) ====================
  if (user.roleNama === "peminjam") {
    const menunggu = mine.filter((b) =>
      ["menunggu_kemahasiswaan", "menunggu_ga"].includes(b.status),
    ).length;
    const disetujuiAkanDatang = mine.filter(
      (b) => b.status === "disetujui" && b.tanggal >= ymd,
    ).length;
    const selesaiBulanIni = mine.filter(
      (b) => b.status === "selesai" && b.tanggal.slice(0, 7) === bulanIni,
    ).length;
    const akanDatang = mine
      .filter((b) =>
        ["menunggu_kemahasiswaan", "menunggu_ga", "disetujui", "berlangsung"].includes(
          b.status,
        ),
      )
      .sort((a, b) => (a.tanggal < b.tanggal ? -1 : 1))
      .slice(0, 5);

    const speechText =
      menunggu > 0
        ? `Ada ${menunggu} pengajuan menunggu diproses. Sabar ya!`
        : disetujuiAkanDatang > 0
          ? `Yeay! ${disetujuiAkanDatang} jadwalmu sudah disetujui dan siap dipakai.`
          : "Siap ajukan ruang? Pilih ruang & tanggal yang kamu mau!";

    const mascotPose =
      disetujuiAkanDatang > 0 && menunggu === 0 ? "success" : "welcome";

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Top Greeting Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              {tanggalTeks}
            </p>
            <h1 className="text-xl sm:text-[28px] font-bold tracking-tight text-foreground truncate">
              {sapaan}, {namaDepan}
            </h1>
          </div>
          <button
            onClick={() => navigate("/pengajuan?status=selesai")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border text-xs font-semibold text-foreground shadow-2xs hover:border-[#0E6BA8] transition-colors shrink-0 cursor-pointer"
          >
            <History className="h-3.5 w-3.5 text-[#00A896]" />
            <span>{selesaiBulanIni} Selesai</span>
          </button>
        </div>

        {/* Grid Utama: Spotlight Card (Foku-inspired) + Jadwal Terdekat */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* Spotlight Mascot Card */}
          <section className="min-w-0 w-full lg:col-span-5 roomie-spotlight p-4 sm:p-6 flex flex-col items-center text-center">
            {/* Balon kata Romi */}
            <div className="bg-white border border-[#DCE7F5] rounded-2xl px-3.5 py-2 shadow-2xs max-w-xs mb-2">
              <p className="text-xs sm:text-sm font-medium text-foreground leading-snug">
                {speechText}
              </p>
            </div>

            <Mascot
              pose={mascotPose}
              size="lg"
              className="!h-28 !w-28 sm:!h-40 sm:!w-40 my-1"
            />

            {/* 2 Metrik Pill Ringkas */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 w-full mt-3">
              <button
                onClick={() => navigate("/pengajuan?status=berjalan")}
                className="bg-white border border-[#DCE7F5] rounded-2xl p-3 sm:p-3.5 text-left hover:border-[#0E6BA8] transition-all cursor-pointer shadow-2xs"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Hourglass className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  <span>Menunggu</span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground mt-0.5">
                  {menunggu}
                </p>
              </button>

              <button
                onClick={() => navigate("/pengajuan?status=disetujui")}
                className="bg-white border border-[#DCE7F5] rounded-2xl p-3 sm:p-3.5 text-left hover:border-[#00A896] transition-all cursor-pointer shadow-2xs"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>Disetujui</span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground mt-0.5">
                  {disetujuiAkanDatang}
                </p>
              </button>
            </div>

            {/* Primary Pill CTA */}
            <Button
              onClick={() => navigate("/ajukan")}
              className="w-full h-11 sm:h-12 mt-3.5 rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white text-sm sm:text-base font-semibold shadow-sm cursor-pointer"
            >
              <CalendarPlus className="h-4 w-4 mr-2" />
              Ajukan Peminjaman Ruang
            </Button>

            {/* Quick action shortcuts */}
            <div className="grid grid-cols-2 gap-2.5 w-full mt-2.5">
              <Button
                variant="outline"
                onClick={() => navigate("/ruang")}
                className="h-10 rounded-full bg-white/90 border-[#DCE7F5] text-xs font-semibold cursor-pointer"
              >
                <Building2 className="h-3.5 w-3.5 mr-1.5 text-[#0E6BA8] shrink-0" />
                <span className="sm:hidden">Katalog</span>
                <span className="hidden sm:inline">Katalog Ruang</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/kalender")}
                className="h-10 rounded-full bg-white/90 border-[#DCE7F5] text-xs font-semibold cursor-pointer"
              >
                <CalendarDays className="h-3.5 w-3.5 mr-1.5 text-[#00A896] shrink-0" />
                <span>Kalender</span>
              </Button>
            </div>
          </section>

          {/* Daftar Acara Berikutnya */}
          <Card className="min-w-0 w-full lg:col-span-7 roomie-card border-[#DCE7F5]">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
              <div className="min-w-0 pr-2">
                <CardTitle className="text-base sm:text-lg font-bold">
                  Jadwal & Pengajuan Aktif
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Ketuk kartu untuk melihat status atau QR Code Satpam.
                </p>
              </div>
              <button
                onClick={() => navigate("/pengajuan")}
                className="text-xs sm:text-sm font-semibold text-[#0E6BA8] hover:underline shrink-0 cursor-pointer"
              >
                Lihat semua
              </button>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
              {akanDatang.length === 0 ? (
                <EmptyState
                  mascot="search"
                  title="Belum ada pengajuan aktif"
                  description="Mulai cari ruang atau lapangan yang tersedia untuk kegiatanmu."
                  action={
                    <Button
                      onClick={() => navigate("/ruang")}
                      className="rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white h-11 px-6 cursor-pointer"
                    >
                      Cari Ruang Sekarang
                    </Button>
                  }
                />
              ) : (
                <ul className="space-y-2.5">
                  {akanDatang.map((b) => (
                    <li
                      key={b.id}
                      onClick={() => navigate(`/pengajuan/${b.id}`)}
                      className="p-3 sm:p-3.5 rounded-2xl border border-border/80 bg-[#F9FBFF] hover:bg-[#E8F3FF]/50 hover:border-[#0E6BA8]/40 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="grid place-items-center h-10 w-10 rounded-xl bg-[#E8F3FF] text-[#0B4F8A] shrink-0">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {b.judulKegiatan}
                          </p>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {b.resource?.nama} · {formatTanggalPendek(b.tanggal)} ·{" "}
                            {b.jamMulai}–{b.jamSelesai}
                          </p>
                        </div>
                      </div>
                      <div className="pl-[52px] sm:pl-0 shrink-0">
                        <StatusBadge status={b.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ==================== MODE OPERATOR DESKTOP (Kemahasiswaan / GA / Admin) ====================
  const outsideCount = persetujuan.filter((b) => b.diLuarJamKerja).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {tanggalTeks} · Konsol Operator
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-foreground">
            {sapaan}, {namaDepan}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {user.roleNama === "admin" ? (
            <Button
              onClick={() => navigate("/admin")}
              className="rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white h-10 px-5 cursor-pointer"
            >
              <Settings2 className="h-4 w-4 mr-2" /> Kelola Sistem
            </Button>
          ) : (
            <Button
              onClick={() => navigate("/persetujuan")}
              className="rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white h-10 px-5 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 mr-2" /> Buka Antrean
            </Button>
          )}
        </div>
      </div>

      {user.roleNama === "admin" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Hero Gradient Card */}
            <div className="min-w-0 md:col-span-5 roomie-hero-gradient p-5 sm:p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-100">
                  Ringkasan Pengajuan
                </p>
                <p className="text-4xl font-extrabold tracking-tight mt-1">
                  {ringkasan?.total ?? 0}
                </p>
                <p className="text-xs text-sky-100 mt-1">
                  Total seluruh pengajuan tercatat di sistem
                </p>
                <button
                  onClick={() => navigate("/laporan")}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-[#081B33] px-3.5 py-2 rounded-full hover:bg-sky-50 transition-colors cursor-pointer"
                >
                  <BarChart3 className="h-3.5 w-3.5" /> Lihat Laporan Lengkap
                </button>
              </div>
              <Mascot pose="welcome" size="lg" className="shrink-0 hidden sm:block" />
            </div>

            {/* 3 Clean KPI Cards */}
            <div className="min-w-0 md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <StatCard
                icon={<Hourglass className="h-5 w-5 text-amber-600" />}
                label="Menunggu keputusan"
                value={ringkasan?.menunggu ?? 0}
                to="/laporan"
                cta="Periksa"
              />
              <StatCard
                icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                label="Disetujui"
                value={ringkasan?.disetujui ?? 0}
                to="/laporan"
                cta="Detail"
              />
              <StatCard
                icon={<History className="h-5 w-5 text-[#0E6BA8]" />}
                label="Selesai"
                value={ringkasan?.selesai ?? 0}
                to="/laporan"
                cta="Rekap"
              />
            </div>
          </div>

          <Card className="roomie-card">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base font-bold">
                Ruang Paling Sering Dipakai
              </CardTitle>
              <button
                onClick={() => navigate("/admin")}
                className="text-xs font-semibold text-[#0E6BA8] hover:underline cursor-pointer"
              >
                Kelola Ruang →
              </button>
            </CardHeader>
            <CardContent>
              {perRuang.length === 0 ? (
                <EmptyState
                  mascot="search"
                  title="Belum ada data pemakaian"
                  description="Statistik pemakaian ruang akan tampil otomatis setelah pengajuan masuk."
                />
              ) : (
                <ul className="space-y-3">
                  {perRuang.map((r, i) => {
                    const max = Math.max(1, perRuang[0]?.jumlah ?? 1);
                    const pct = Math.round((r.jumlah / max) * 100);
                    return (
                      <li key={r.nama} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-foreground">
                            {i + 1}. {r.nama}
                          </span>
                          <span className="font-bold text-[#0B4F8A]">
                            {r.jumlah}× dipakai
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0E6BA8] to-[#00A896]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Kemahasiswaan / GA Operator Hero Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="min-w-0 md:col-span-6 roomie-hero-gradient p-5 sm:p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-100">
                  {user.roleNama === "kemahasiswaan"
                    ? "Verifikasi Tahap 1"
                    : "Persetujuan Tahap 2 (GA)"}
                </p>
                <p className="text-4xl font-extrabold tracking-tight mt-1">
                  {persetujuan.length}
                </p>
                <p className="text-xs text-sky-100 mt-1">
                  Pengajuan menunggu keputusan Anda saat ini
                </p>
                <button
                  onClick={() => navigate("/persetujuan")}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-[#081B33] px-4 py-2 rounded-full hover:bg-sky-50 transition-colors cursor-pointer"
                >
                  Proses Antrean <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <Mascot
                pose={persetujuan.length === 0 ? "success" : "welcome"}
                size="lg"
                className="shrink-0 hidden sm:block"
              />
            </div>

            <div className="min-w-0 md:col-span-6 grid grid-cols-2 gap-2.5 sm:gap-3.5">
              {user.roleNama === "ga" ? (
                <StatCard
                  icon={<Moon className="h-5 w-5 text-amber-600" />}
                  label="Di luar jam kerja"
                  value={outsideCount}
                  to="/persetujuan"
                  cta="Periksa khusus"
                />
              ) : (
                <StatCard
                  icon={<ClipboardList className="h-5 w-5 text-[#0E6BA8]" />}
                  label="Total Pengajuan"
                  value={ringkasan?.total ?? 0}
                  to="/laporan"
                  cta="Laporan"
                />
              )}
              <StatCard
                icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                label="Disetujui"
                value={ringkasan?.disetujui ?? 0}
                to="/kalender"
                cta="Cek Kalender"
              />
            </div>
          </div>

          <Card className="roomie-card">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle className="text-base font-bold">
                  Antrean Prioritas (Pengajuan Tertua)
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Klik baris untuk langsung meninjau dan memberi keputusan.
                </p>
              </div>
              <button
                onClick={() => navigate("/persetujuan")}
                className="text-xs sm:text-sm font-semibold text-[#0E6BA8] hover:underline cursor-pointer"
              >
                Buka semua
              </button>
            </CardHeader>
            <CardContent>
              {persetujuan.length === 0 ? (
                <EmptyState
                  mascot="success"
                  title="Semua antrean selesai!"
                  description="Belum ada pengajuan baru yang menunggu keputusan Anda."
                />
              ) : (
                <ul className="space-y-2.5">
                  {persetujuan
                    .slice()
                    .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1))
                    .slice(0, 5)
                    .map((b) => (
                      <li
                        key={b.id}
                        onClick={() => navigate(`/persetujuan?detail=${b.id}`)}
                        className="p-3.5 rounded-2xl border border-border/80 bg-[#F9FBFF] hover:bg-[#E8F3FF]/50 hover:border-[#0E6BA8]/40 flex flex-wrap sm:flex-nowrap items-center gap-3 cursor-pointer transition-all"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-[#0E6BA8]">
                              {b.kodeBooking}
                            </span>
                            {b.diLuarJamKerja && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                <Moon className="h-3 w-3" /> Di luar jam kerja
                              </span>
                            )}
                          </div>
                          <p className="font-semibold text-sm text-foreground truncate mt-0.5">
                            {b.judulKegiatan}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {b.pemohon?.nama} · {b.resource?.nama} ·{" "}
                            {formatTanggalPendek(b.tanggal)} ({b.jamMulai}–{b.jamSelesai})
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#081B33] bg-white border border-border px-3 py-1.5 rounded-full shrink-0">
                          Tinjau <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  to,
  cta,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  to?: string;
  cta?: string;
}) {
  return (
    <button
      onClick={() => to && navigate(to)}
      disabled={!to}
      className={`text-left roomie-card p-4 sm:p-5 flex flex-col justify-between transition-all ${
        to ? "hover:border-[#0E6BA8]/50 hover:shadow-md cursor-pointer" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="grid place-items-center h-10 w-10 rounded-xl bg-[#E8F3FF]">
          {icon}
        </div>
        {to && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
      </div>
      <div className="mt-3">
        <p className="text-3xl font-extrabold tracking-tight text-foreground">
          {value}
        </p>
        <p className="text-xs sm:text-sm font-medium text-muted-foreground mt-0.5">
          {label}
        </p>
      </div>
      {cta && to && (
        <p className="text-xs text-[#0E6BA8] mt-2 font-semibold">{cta} →</p>
      )}
    </button>
  );
}
