"use client";

import { useState } from "react";
import { useAuth } from "../auth";
import { useRoute, navigate } from "../router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff, Building2, CheckCircle2 } from "lucide-react";
import { useMeta } from "../meta";
import { Mascot } from "../ui-bits";

const DEMO = [
  { email: "mahasiswa@roomie.test", label: "Peminjam", nama: "Rani Putri", role: "Mode HP" },
  { email: "kemahasiswaan@roomie.test", label: "Kemahasiswaan", nama: "Bu Sari", role: "Tahap 1" },
  { email: "ga@roomie.test", label: "Sarpras / GA", nama: "Pak Budi", role: "Tahap 2" },
  { email: "satpam@roomie.test", label: "Satpam", nama: "Pak Dimas", role: "Check-in QR" },
  { email: "admin@roomie.test", label: "Administrator", nama: "Admin ROOMIE", role: "Desktop" },
];

export function Masuk() {
  const route = useRoute();
  const startTab = route.segments[0] === "daftar" ? "daftar" : "masuk";
  const [tab, setTab] = useState<"masuk" | "daftar">(startTab);
  const { login, register } = useAuth();
  const { meta } = useMeta();

  // login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  // daftar state
  const [dNama, setDNama] = useState("");
  const [dNim, setDNim] = useState("");
  const [dEmail, setDEmail] = useState("");
  const [dHp, setDHp] = useState("");
  const [dUnit, setDUnit] = useState("");
  const [dPw, setDPw] = useState("");
  const [dPw2, setDPw2] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(email, password);
      toast.success(`Selamat datang, ${u.nama.split(" ")[0]}!`);
      navigate(u.roleNama === "satpam" ? "/satpam" : "/beranda");
    } catch (e: any) {
      toast.error(e.message || "Email atau kata sandi salah.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDaftar(e: React.FormEvent) {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (dNama.trim().length < 2) f.nama = "Nama lengkap minimal 2 karakter.";
    if (!/^\S+@\S+\.\S+$/.test(dEmail)) f.email = "Format email tidak valid.";
    if (dNim.trim().length < 3) f.nimNip = "NIM/NIP minimal 3 karakter.";
    if (dPw.length < 8) f.password = "Kata sandi minimal 8 karakter.";
    if (dPw !== dPw2) f.konfirmasi = "Konfirmasi tidak cocok.";
    setErr(f);
    if (Object.keys(f).length > 0) return;
    setBusy(true);
    try {
      const u = await register({
        nama: dNama,
        nimNip: dNim,
        email: dEmail,
        noHp: dHp,
        unitId: dUnit,
        password: dPw,
        konfirmasiPassword: dPw2,
      });
      toast.success(`Selamat datang, ${u.nama.split(" ")[0]}!`);
      navigate("/beranda");
    } catch (e: any) {
      if (e.fields) setErr(e.fields);
      else toast.error(e.message || "Pendaftaran gagal.");
    } finally {
      setBusy(false);
    }
  }

  async function demoLogin(em: string, e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    if (busy) return;
    setEmail(em);
    setPassword("Roomie123!");
    setBusy(true);
    try {
      const u = await login(em, "Roomie123!");
      toast.success(`Masuk sebagai ${u.nama.split(" ")[0]}.`);
      navigate(u.roleNama === "satpam" ? "/satpam" : "/beranda");
    } catch (e: any) {
      toast.error(e.message || "Gagal masuk.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-stretch sm:items-center justify-center bg-background px-4 py-8 sm:py-12">
      <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Branding & Spotlight Maskot kiri (Desktop) */}
        <div className="hidden lg:flex lg:col-span-6 flex-col gap-6">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.png"
              alt="ROOMIE Logo"
              className="h-14 w-auto object-contain drop-shadow-xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display text-3xl font-extrabold tracking-tight text-foreground">
                  ROOMIE
                </p>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F3FF] text-[#0B4F8A] border border-[#BFDBFE]">
                  Kampus CWE
                </span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">
                Sistem Peminjaman Ruang & Lapangan Kampus
              </p>
            </div>
          </div>

          {/* Mascot Spotlight Card */}
          <div className="roomie-spotlight p-6 flex items-center gap-5">
            <Mascot pose="welcome" size="xl" className="shrink-0" />
            <div className="space-y-3">
              <div className="inline-block bg-white border border-[#DCE7F5] rounded-2xl rounded-bl-xs px-4 py-2.5 shadow-2xs">
                <p className="text-sm font-semibold text-foreground">
                  Hai! Aku <span className="text-[#0E6BA8]">Romi</span> 👋
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Siap bantu pinjam ruang kelas, auditorium, atau lapangan tanpa ribet kertas CWE-FORM.
                </p>
              </div>
              <ul className="space-y-1.5 text-xs font-medium text-foreground/85">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00A896] shrink-0" />
                  Cek jadwal & bebas bentrok otomatis
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00A896] shrink-0" />
                  Persetujuan 2 tahap Kemahasiswaan & GA
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00A896] shrink-0" />
                  Bukti digital resmi + QR Code Satpam
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Kartu Form Masuk / Daftar (Kanan / Mobile) */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          {/* Mobile Mini Hero dengan Maskot */}
          <div className="lg:hidden roomie-spotlight p-4 mb-4 flex items-center gap-3.5">
            <Mascot pose="welcome" size="md" className="shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="ROOMIE Logo" className="h-6 w-auto object-contain" />
                <span className="font-display text-lg font-extrabold tracking-tight">
                  ROOMIE
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 leading-snug">
                Pinjam ruang & lapangan kampus lebih cepat, tanpa kertas.
              </p>
            </div>
          </div>

          <div className="roomie-card p-6 sm:p-8">
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-muted rounded-full mb-6">
              <button
                type="button"
                onClick={() => setTab("masuk")}
                className={`h-10 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  tab === "masuk"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => setTab("daftar")}
                className={`h-10 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  tab === "daftar"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Daftar Akun
              </button>
            </div>

            {tab === "masuk" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Kampus</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@roomie.test"
                    className="h-11 rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Kata Sandi</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPw ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="h-11 rounded-xl pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 grid place-items-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label={showPw ? "Sembunyikan sandi" : "Tampilkan sandi"}
                    >
                      {showPw ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={busy}
                  className="w-full h-12 rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white text-base font-semibold shadow-sm cursor-pointer"
                >
                  {busy ? "Memproses..." : "Masuk Sekarang"}
                </Button>
                <p className="text-sm text-center text-muted-foreground">
                  Belum punya akun?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("daftar")}
                    className="text-[#0E6BA8] font-semibold hover:underline cursor-pointer"
                  >
                    Daftar
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleDaftar} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="dNama">Nama Lengkap</Label>
                  <Input
                    id="dNama"
                    value={dNama}
                    onChange={(e) => setDNama(e.target.value)}
                    className="h-11 rounded-xl"
                    required
                  />
                  {err.nama && (
                    <p className="text-xs text-destructive">{err.nama}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="dNim">NIM / NIP</Label>
                    <Input
                      id="dNim"
                      value={dNim}
                      onChange={(e) => setDNim(e.target.value)}
                      className="h-11 rounded-xl"
                      required
                    />
                    {err.nimNip && (
                      <p className="text-xs text-destructive">{err.nimNip}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="dHp">No. HP</Label>
                    <Input
                      id="dHp"
                      inputMode="tel"
                      value={dHp}
                      onChange={(e) => setDHp(e.target.value)}
                      placeholder="0812-..."
                      className="h-11 rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dEmail">Email</Label>
                  <Input
                    id="dEmail"
                    type="email"
                    value={dEmail}
                    onChange={(e) => setDEmail(e.target.value)}
                    className="h-11 rounded-xl"
                    required
                  />
                  {err.email && (
                    <p className="text-xs text-destructive">{err.email}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dUnit">Unit / Ormawa / Prodi</Label>
                  <Select value={dUnit} onValueChange={setDUnit}>
                    <SelectTrigger id="dUnit" className="w-full h-11 rounded-xl">
                      <SelectValue placeholder="Pilih unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {meta.units.map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          <span className="flex items-center gap-2">
                            <Building2 className="h-3.5 w-3.5 opacity-60" />
                            {u.nama}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="dPw">Kata Sandi</Label>
                    <Input
                      id="dPw"
                      type="password"
                      value={dPw}
                      onChange={(e) => setDPw(e.target.value)}
                      className="h-11 rounded-xl"
                      required
                    />
                    {err.password && (
                      <p className="text-xs text-destructive">{err.password}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="dPw2">Ulangi Sandi</Label>
                    <Input
                      id="dPw2"
                      type="password"
                      value={dPw2}
                      onChange={(e) => setDPw2(e.target.value)}
                      className="h-11 rounded-xl"
                      required
                    />
                    {err.konfirmasi && (
                      <p className="text-xs text-destructive">{err.konfirmasi}</p>
                    )}
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={busy}
                  className="w-full h-12 rounded-full bg-[#081B33] hover:bg-[#0F3460] text-white text-base font-semibold cursor-pointer"
                >
                  {busy ? "Memproses..." : "Daftar & Masuk"}
                </Button>
                <p className="text-sm text-center text-muted-foreground">
                  Sudah punya akun?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("masuk")}
                    className="text-[#0E6BA8] font-semibold hover:underline cursor-pointer"
                  >
                    Masuk
                  </button>
                </p>
              </form>
            )}

            {/* Panel akun demo */}
            {meta.demoMode && (
              <div className="mt-6 pt-5 border-t border-border/80">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5">
                  Masuk Cepat (Akun Demo)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DEMO.map((d) => (
                    <button
                      key={d.email}
                      type="button"
                      onClick={(e) => demoLogin(d.email, e)}
                      disabled={busy}
                      className="text-left px-3 py-2.5 rounded-xl border border-border bg-[#F8FBFF] hover:border-[#0E6BA8] hover:bg-[#E8F3FF]/60 transition-all disabled:opacity-50 cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="block text-xs font-bold text-foreground group-hover:text-[#0B4F8A]">
                          {d.label}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white border border-border/80 text-muted-foreground font-medium">
                          {d.role}
                        </span>
                      </div>
                      <span className="block text-[11px] text-muted-foreground truncate mt-0.5">
                        {d.nama}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground mt-2.5 text-center">
                  Kata sandi semua akun demo:{" "}
                  <code className="font-mono font-semibold text-foreground">
                    Roomie123!
                  </code>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
