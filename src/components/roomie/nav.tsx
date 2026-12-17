"use client";

import { useEffect, useState } from "react";
import { useAuth } from "./auth";
import { useRoute, navigate } from "./router";
import { api } from "./api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  LogOut,
  Menu,
  User as UserIcon,
  Building2,
  CalendarDays,
  Home,
  ClipboardList,
  ShieldCheck,
  BarChart3,
  Settings2,
  CalendarPlus,
} from "lucide-react";

const MENU: Record<string, { label: string; to: string; icon: any }[]> = {
  peminjam: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Ruang & Lapangan", to: "/ruang", icon: Building2 },
    { label: "Ajukan Pinjam", to: "/ajukan", icon: CalendarPlus },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Pengajuan Saya", to: "/pengajuan", icon: ClipboardList },
  ],
  kemahasiswaan: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Persetujuan", to: "/persetujuan", icon: ShieldCheck },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Laporan", to: "/laporan", icon: BarChart3 },
  ],
  ga: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Persetujuan", to: "/persetujuan", icon: ShieldCheck },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Laporan", to: "/laporan", icon: BarChart3 },
  ],
  satpam: [
    { label: "Hari Ini & QR", to: "/satpam", icon: ShieldCheck },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
  ],
  admin: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Kelola Sistem", to: "/admin", icon: Settings2 },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Laporan", to: "/laporan", icon: BarChart3 },
    { label: "Hari Ini (Satpam)", to: "/satpam", icon: ShieldCheck },
  ],
};

const BOTTOM_NAV: Record<string, { label: string; to: string; icon: any }[]> = {
  peminjam: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Ruang", to: "/ruang", icon: Building2 },
    { label: "Ajukan", to: "/ajukan", icon: CalendarPlus },
    { label: "Pengajuan", to: "/pengajuan", icon: ClipboardList },
    { label: "Profil", to: "/profil", icon: UserIcon },
  ],
  kemahasiswaan: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Persetujuan", to: "/persetujuan", icon: ShieldCheck },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Laporan", to: "/laporan", icon: BarChart3 },
    { label: "Profil", to: "/profil", icon: UserIcon },
  ],
  ga: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Persetujuan", to: "/persetujuan", icon: ShieldCheck },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Laporan", to: "/laporan", icon: BarChart3 },
    { label: "Profil", to: "/profil", icon: UserIcon },
  ],
  satpam: [
    { label: "Hari Ini", to: "/satpam", icon: ShieldCheck },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Notifikasi", to: "/notifikasi", icon: Bell },
    { label: "Profil", to: "/profil", icon: UserIcon },
  ],
  admin: [
    { label: "Beranda", to: "/beranda", icon: Home },
    { label: "Kalender", to: "/kalender", icon: CalendarDays },
    { label: "Laporan", to: "/laporan", icon: BarChart3 },
    { label: "Admin", to: "/admin", icon: Settings2 },
    { label: "Profil", to: "/profil", icon: UserIcon },
  ],
};

const ROLE_LABELS: Record<string, { label: string; badge: string }> = {
  peminjam: {
    label: "Peminjam",
    badge: "bg-[#E8F3FF] text-[#0B4F8A] border-[#BFDBFE]",
  },
  kemahasiswaan: {
    label: "Kemahasiswaan",
    badge: "bg-sky-50 text-sky-800 border-sky-200",
  },
  ga: {
    label: "Sarpras / GA",
    badge: "bg-teal-50 text-teal-800 border-teal-200",
  },
  satpam: {
    label: "Satpam Kampus",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
  },
  admin: {
    label: "Administrator",
    badge: "bg-slate-100 text-slate-800 border-slate-200",
  },
};

export function Nav() {
  const { user, logout, setUnread } = useAuth();
  const route = useRoute();
  const [open, setOpen] = useState(false);

  // muat ulang jumlah belum dibaca tiap 30 detik
  useEffect(() => {
    if (!user) return;
    let active = true;
    const tick = async () => {
      try {
        const d = await api<{ unread: number }>("/api/notifikasi");
        if (active && typeof d.unread === "number") setUnread(d.unread);
      } catch {}
    };
    const t = setInterval(tick, 30000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [user, setUnread]);

  if (!user) return null;
  const items = MENU[user.roleNama] ?? [];
  const bottomItems = BOTTOM_NAV[user.roleNama] ?? BOTTOM_NAV.peminjam;
  const roleInfo = ROLE_LABELS[user.roleNama] ?? {
    label: user.roleNama,
    badge: "bg-muted text-muted-foreground border-border",
  };

  const isActive = (to: string) => {
    if (to === "/beranda") return route.path === "/beranda" || route.path === "/";
    return route.path === to || route.path.startsWith(to + "/");
  };

  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.success("Anda telah keluar.");
    navigate("/masuk");
  };

  return (
    <>
      {/* Desktop Left Sidebar Rail (Mode Operator & Laptop) */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-card border-r border-border z-30">
        {/* Brand */}
        <div className="px-5 h-16 flex items-center gap-3 border-b border-border/70">
          <button
            onClick={() => navigate("/beranda")}
            className="flex items-center gap-2.5 text-left cursor-pointer hover:opacity-90 transition-opacity"
            aria-label="ROOMIE beranda"
          >
            <img
              src="/logo.png"
              alt="ROOMIE Logo"
              className="h-9 w-auto object-contain"
            />
            <div>
              <span className="font-display font-extrabold text-lg tracking-tight text-foreground leading-none block">
                ROOMIE
              </span>
              <span className="text-[11px] text-muted-foreground font-medium block mt-0.5">
                Kampus CWE
              </span>
            </div>
          </button>
        </div>

        {/* Role tag */}
        <div className="px-5 pt-4 pb-2">
          <span
            className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border ${roleInfo.badge}`}
          >
            {roleInfo.label}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto roomie-scroll" aria-label="Menu Utama">
          {items.map((it) => {
            const Icon = it.icon;
            const active = isActive(it.to);
            return (
              <button
                key={it.to + it.label}
                onClick={() => go(it.to)}
                className={`w-full px-3.5 h-11 rounded-xl text-sm font-medium flex items-center gap-3 transition-all cursor-pointer ${
                  active
                    ? "bg-[#081B33] text-white shadow-xs font-semibold"
                    : "text-foreground/75 hover:bg-[#E8F3FF]/70 hover:text-[#0B4F8A]"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{it.label}</span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-border/70">
            <button
              onClick={() => go("/notifikasi")}
              className={`w-full px-3.5 h-11 rounded-xl text-sm font-medium flex items-center gap-3 transition-all cursor-pointer ${
                isActive("/notifikasi")
                  ? "bg-[#081B33] text-white shadow-xs font-semibold"
                  : "text-foreground/75 hover:bg-[#E8F3FF]/70 hover:text-[#0B4F8A]"
              }`}
            >
              <Bell className="h-[18px] w-[18px] shrink-0" />
              <span>Notifikasi</span>
              {user.unread > 0 && (
                <span
                  className={`ml-auto min-w-[22px] h-5 px-1.5 grid place-items-center rounded-full text-[11px] font-bold ${
                    isActive("/notifikasi")
                      ? "bg-white text-[#081B33]"
                      : "bg-destructive text-destructive-foreground"
                  }`}
                >
                  {user.unread > 99 ? "99+" : user.unread}
                </span>
              )}
            </button>
          </div>
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="p-3 border-t border-border/70 space-y-1.5 bg-[#F8FBFF]">
          <button
            onClick={() => go("/profil")}
            className={`w-full p-2.5 rounded-xl flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
              isActive("/profil")
                ? "bg-[#E8F3FF] text-[#0B4F8A]"
                : "hover:bg-muted/70"
            }`}
          >
            <span className="grid place-items-center h-9 w-9 rounded-full bg-[#0E6BA8]/12 text-[#0E6BA8] font-bold text-sm shrink-0">
              {user.nama.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-foreground truncate">
                {user.nama}
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {user.unitNama || user.email}
              </p>
            </div>
          </button>
          <button
            onClick={handleLogout}
            className="w-full px-3 h-9 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar dari akun
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Top Header Bar */}
      <header className="no-print lg:hidden sticky top-0 z-40 w-full border-b border-border/80 bg-card/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-3 sm:px-4 h-15 flex items-center justify-between gap-2">
          <button
            onClick={() => navigate("/beranda")}
            className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer"
            aria-label="ROOMIE beranda"
          >
            <img
              src="/logo.png"
              alt="ROOMIE Logo"
              className="h-9 w-auto object-contain"
            />
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-base tracking-tight text-foreground leading-none">
                ROOMIE
              </span>
              <span className="text-[11px] text-muted-foreground font-medium mt-0.5">
                {roleInfo.label}
              </span>
            </div>
          </button>

          {/* Tablet inline links (md only) */}
          <nav className="hidden md:flex items-center gap-1 ml-3">
            {items.map((it) => {
              const Icon = it.icon;
              const active = isActive(it.to);
              return (
                <button
                  key={it.to + it.label}
                  onClick={() => go(it.to)}
                  className={`px-3 h-9 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#081B33] text-white"
                      : "text-foreground/75 hover:bg-[#E8F3FF] hover:text-[#0B4F8A]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {it.label}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={() => navigate("/notifikasi")}
              className="relative h-11 w-11 grid place-items-center rounded-xl hover:bg-muted text-foreground/80 transition-colors cursor-pointer"
              aria-label="Notifikasi"
            >
              <Bell className="h-5 w-5" />
              {user.unread > 0 && (
                <span className="absolute top-2 right-2 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
                  {user.unread > 99 ? "99+" : user.unread}
                </span>
              )}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="hidden md:inline-flex h-10 pl-2 pr-3 rounded-xl hover:bg-muted border border-border/70 items-center gap-2 text-sm cursor-pointer"
                  aria-label="Menu akun"
                >
                  <span className="grid place-items-center h-7 w-7 rounded-full bg-[#E8F3FF] text-[#0B4F8A] font-bold text-xs">
                    {user.nama.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="max-w-[100px] truncate font-semibold text-xs">
                    {user.nama.split(" ")[0]}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-0.5 py-1">
                    <span className="font-bold text-sm truncate">{user.nama}</span>
                    <span className="text-xs text-muted-foreground font-normal truncate">
                      {user.email}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profil")} className="cursor-pointer">
                  <UserIcon className="h-4 w-4 mr-2" /> Profil Saya
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="h-4 w-4 mr-2" /> Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Drawer menu on mobile for extra links like Kalender / Notifikasi / Logout */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  className="md:hidden h-11 w-11 grid place-items-center rounded-xl hover:bg-muted border border-border/60 cursor-pointer"
                  aria-label="Menu Lengkap"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 p-0 flex flex-col">
                <SheetTitle className="sr-only">Navigasi Utama</SheetTitle>
                <div className="h-16 px-4 flex items-center gap-3 border-b">
                  <img src="/logo.png" alt="ROOMIE Logo" className="h-9 w-auto object-contain" />
                  <div>
                    <span className="font-display font-bold tracking-tight text-base block">
                      ROOMIE
                    </span>
                    <span className="text-[11px] text-muted-foreground block">
                      {roleInfo.label}
                    </span>
                  </div>
                </div>
                <div className="p-3.5 border-b bg-[#F3F7FC]">
                  <p className="text-sm font-bold text-foreground truncate">{user.nama}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <nav className="p-3 flex flex-col gap-1 flex-1 overflow-y-auto">
                  {items.map((it) => {
                    const Icon = it.icon;
                    const active = isActive(it.to);
                    return (
                      <button
                        key={it.to + it.label}
                        onClick={() => go(it.to)}
                        className={`px-3.5 h-11 rounded-xl text-sm font-medium inline-flex items-center gap-3 transition-colors cursor-pointer ${
                          active
                            ? "bg-[#081B33] text-white font-semibold"
                            : "text-foreground/80 hover:bg-[#E8F3FF]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {it.label}
                      </button>
                    );
                  })}
                  <div className="my-2 border-t border-border" />
                  <button
                    onClick={() => go("/profil")}
                    className="px-3.5 h-11 rounded-xl text-sm font-medium inline-flex items-center gap-3 text-foreground/80 hover:bg-[#E8F3FF] cursor-pointer"
                  >
                    <UserIcon className="h-4 w-4" /> Profil Saya
                  </button>
                  <button
                    onClick={() => go("/notifikasi")}
                    className="px-3.5 h-11 rounded-xl text-sm font-medium inline-flex items-center gap-3 text-foreground/80 hover:bg-[#E8F3FF] cursor-pointer"
                  >
                    <Bell className="h-4 w-4" /> Notifikasi
                    {user.unread > 0 && (
                      <span className="ml-auto min-w-[22px] h-5 px-1.5 grid place-items-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
                        {user.unread}
                      </span>
                    )}
                  </button>
                </nav>
                <div className="p-4 border-t">
                  <Button
                    variant="outline"
                    className="w-full h-11 text-destructive hover:bg-destructive/10"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4 mr-2" /> Keluar
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Foku-inspired clean white bar, max 5 items) */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border shadow-[0_-6px_20px_rgba(8,27,51,0.06)] px-2 py-1.5"
      >
        <div className="flex items-center justify-around max-w-md mx-auto gap-1">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <button
                key={item.label}
                onClick={() => go(item.to)}
                className={`flex flex-col items-center justify-center min-h-[46px] flex-1 py-1 px-1.5 rounded-xl transition-all cursor-pointer ${
                  active
                    ? "bg-[#E8F3FF] text-[#081B33] font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon
                  className={`h-5 w-5 mb-0.5 ${
                    active ? "text-[#0E6BA8] stroke-[2.4]" : "stroke-[1.8]"
                  }`}
                />
                <span className="text-[10px] leading-tight truncate max-w-[64px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
