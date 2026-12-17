import { withApi } from "@/lib/api-handler";
import { ERR } from "@/lib/errors";
import { db } from "@/lib/db";
import { loadSettings, loadLibur } from "@/lib/settings";
import {
  tanggalPalingCepat,
  STATUS_TAHAN_JADWAL,
  STATUS_LABEL,
  TIPE_RUANG,
} from "@/lib/rules";
import { tanggalHariIniWIB, tambahHariKalender } from "@/lib/wib";

type Action = { label: string; to: string };

function formatTglID(ymd: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(ymd + "T12:00:00+07:00"));
  } catch {
    return ymd;
  }
}

export const POST = withApi(async (ctx) => {
  const body = (await ctx.req.json().catch(() => ({}))) as {
    message?: string;
  };
  const qRaw = (body.message ?? "").trim();
  if (!qRaw) {
    throw ERR.INPUT_TIDAK_VALID({ message: "Tuliskan pertanyaan terlebih dahulu." });
  }
  const q = qRaw.toLowerCase();
  const user = ctx.user!;

  const [settings, libur] = await Promise.all([loadSettings(), loadLibur()]);
  const hariIni = tanggalHariIniWIB();
  const palingCepat = tanggalPalingCepat(hariIni, settings, libur);

  // 1. Cek pertanyaan tentang status / antrean / jadwal pengguna
  if (
    q.includes("status") ||
    q.includes("pengajuan saya") ||
    q.includes("antrean") ||
    q.includes("antrian") ||
    q.includes("hari ini")
  ) {
    if (user.roleNama === "peminjam") {
      const mine = await db.booking.findMany({
        where: { pemohonId: user.id },
        include: { resource: { select: { nama: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      });
      const aktif = mine.filter((b) =>
        ["menunggu_kemahasiswaan", "menunggu_ga", "disetujui", "berlangsung"].includes(
          b.status,
        ),
      );
      if (aktif.length === 0) {
        return ctx.json({
          reply:
            "Saat ini kamu belum punya pengajuan aktif. Mau ajukan peminjaman ruang baru? Paling cepat untuk tanggal " +
            formatTglID(palingCepat) +
            ".",
          actions: [
            { label: "Cari Ruang", to: "/ruang" },
            { label: "Ajukan Peminjaman", to: "/ajukan" },
          ],
          suggestions: ["Ruang apa saja yang tersedia?", "Syarat pinjam ruang"],
        });
      }
      const list = aktif
        .slice(0, 3)
        .map(
          (b) =>
            `• ${b.judulKegiatan} (${b.resource.nama}, ${b.tanggal} ${b.jamMulai}–${b.jamSelesai}) → ${STATUS_LABEL[b.status] ?? b.status}`,
        )
        .join("\n");
      return ctx.json({
        reply: `Kamu punya ${aktif.length} pengajuan aktif:\n${list}`,
        actions: [
          { label: "Lihat Pengajuan Saya", to: "/pengajuan" },
          { label: "Buka Pengajuan Terbaru", to: `/pengajuan/${aktif[0].id}` },
        ],
        suggestions: ["Kapan bisa dibatalkan?", "Cek ruang kosong"],
      });
    }

    if (user.roleNama === "kemahasiswaan" || user.roleNama === "ga") {
      const targetStatus =
        user.roleNama === "kemahasiswaan"
          ? "menunggu_kemahasiswaan"
          : "menunggu_ga";
      const queue = await db.booking.findMany({
        where: { status: targetStatus },
        include: { resource: { select: { nama: true } } },
        orderBy: { createdAt: "asc" },
        take: 5,
      });
      const luarJam = queue.filter((b) => b.diLuarJamKerja === 1).length;
      if (queue.length === 0) {
        return ctx.json({
          reply: "Antrean persetujuan Anda saat ini kosong! Semua pengajuan sudah ditindaklanjuti.",
          actions: [{ label: "Lihat Riwayat Persetujuan", to: "/persetujuan" }],
          suggestions: ["Ringkasan laporan", "Cek kalender kampus"],
        });
      }
      const preview = queue
        .slice(0, 3)
        .map(
          (b) =>
            `• ${b.kodeBooking} — ${b.judulKegiatan} (${b.resource.nama}, ${b.tanggal})`,
        )
        .join("\n");
      return ctx.json({
        reply:
          `Ada ${queue.length} pengajuan menunggu persetujuan Anda` +
          (user.roleNama === "ga" && luarJam > 0
            ? ` (${luarJam} di antaranya di luar jam kerja)`
            : "") +
          `:\n${preview}`,
        actions: [{ label: "Buka Antrean Persetujuan", to: "/persetujuan" }],
        suggestions: ["Cek kalender kampus", "Buka laporan"],
      });
    }

    if (user.roleNama === "satpam") {
      const todayList = await db.booking.findMany({
        where: {
          tanggal: hariIni,
          status: { in: ["disetujui", "berlangsung"] },
        },
        include: { resource: { select: { nama: true } } },
        orderBy: { jamMulai: "asc" },
      });
      if (todayList.length === 0) {
        return ctx.json({
          reply: `Hari ini (${formatTglID(hariIni)}) belum ada jadwal peminjaman yang berstatus Disetujui atau Berlangsung.`,
          actions: [{ label: "Buka Halaman Satpam", to: "/satpam" }],
          suggestions: ["Cek kalender kampus"],
        });
      }
      const preview = todayList
        .slice(0, 4)
        .map(
          (b) =>
            `• ${b.jamMulai}–${b.jamSelesai} | ${b.resource.nama} — ${b.judulKegiatan} (${STATUS_LABEL[b.status] ?? b.status})`,
        )
        .join("\n");
      return ctx.json({
        reply: `Ada ${todayList.length} jadwal ruang hari ini (${formatTglID(hariIni)}):\n${preview}`,
        actions: [{ label: "Kelola Check-in / Out", to: "/satpam" }],
        suggestions: ["Cara check-out ruang"],
      });
    }
  }

  // 2. Cek pertanyaan tentang aturan / syarat / cara ajukan / pembatalan / H-2
  if (
    q.includes("syarat") ||
    q.includes("aturan") ||
    q.includes("ketentuan") ||
    q.includes("cara") ||
    q.includes("kapan") ||
    q.includes("paling cepat") ||
    q.includes("batal") ||
    q.includes("minimal")
  ) {
    return ctx.json({
      reply:
        `Aturan utama peminjaman ruang ROOMIE:\n` +
        `• Pengajuan minimal ${settings.min_hari_kerja_pengajuan} hari kerja sebelumnya — paling cepat hari ini untuk tanggal ${formatTglID(palingCepat)}.\n` +
        `• Jam kerja normal: ${settings.jam_kerja_mulai}–${settings.jam_kerja_selesai} WIB (pengajuan di luar jam/hari kerja tetap diterima dengan penanda khusus GA).\n` +
        `• Durasi minimal 30 menit (kelipatan 15 menit), jumlah peserta tidak melebihi kapasitas ruang.\n` +
        `• Pembatalan maksimal H-${settings.min_hari_pembatalan} sebelum tanggal acara.\n` +
        `• Alur persetujuan: Pemohon → Kemahasiswaan → GA → Disetujui (terbit QR Check-in Satpam).`,
      actions:
        user.roleNama === "peminjam"
          ? [
              { label: "Ajukan Sekarang", to: "/ajukan" },
              { label: "Lihat Katalog Ruang", to: "/ruang" },
            ]
          : [{ label: "Lihat Kalender", to: "/kalender" }],
      suggestions: [
        "Ruang apa saja yang tersedia?",
        "Cari ruang kapasitas 40 orang",
      ],
    });
  }

  // 3. Cek pencarian ruang, kapasitas, atau ketersediaan tanggal
  if (
    q.includes("ruang") ||
    q.includes("kosong") ||
    q.includes("tersedia") ||
    q.includes("kapasitas") ||
    q.includes("peserta") ||
    q.includes("orang") ||
    q.includes("auditorium") ||
    q.includes("lapangan") ||
    q.includes("meeting") ||
    q.includes("kelas") ||
    q.includes("besok") ||
    q.includes("lusa")
  ) {
    const capMatch = q.match(/(\d{2,3})\s*(orang|peserta|kapasitas)?/);
    const minCap = capMatch ? parseInt(capMatch[1], 10) : 0;

    let targetTgl = palingCepat;
    if (q.includes("besok")) targetTgl = tambahHariKalender(hariIni, 1);
    else if (q.includes("lusa")) targetTgl = tambahHariKalender(hariIni, 2);

    const resources = await db.resource.findMany({
      where: { isActive: 1 },
      orderBy: { kapasitas: "asc" },
    });

    let matched = resources;
    if (q.includes("auditorium")) {
      matched = matched.filter((r) => r.tipe === "auditorium");
    } else if (q.includes("lapangan")) {
      matched = matched.filter((r) => r.tipe === "lapangan");
    } else if (q.includes("meeting")) {
      matched = matched.filter((r) => r.tipe === "ruang_meeting");
    } else if (q.includes("kelas")) {
      matched = matched.filter((r) => r.tipe === "ruang_kelas");
    }

    if (minCap > 0) {
      matched = matched.filter((r) => r.kapasitas >= minCap);
    }

    if (matched.length === 0) {
      return ctx.json({
        reply: `Maaf, belum ada ruang aktif yang cocok${minCap > 0 ? ` untuk kapasitas ${minCap} orang` : ""}. Ruang terbesar saat ini adalah Auditorium (kapasitas 200 orang).`,
        actions: [{ label: "Lihat Semua Ruang", to: "/ruang" }],
        suggestions: ["Ruang apa saja yang tersedia?", "Syarat pinjam ruang"],
      });
    }

    const bookingsOnDate = await db.booking.findMany({
      where: {
        resourceId: { in: matched.map((r) => r.id) },
        tanggal: targetTgl,
        status: { in: STATUS_TAHAN_JADWAL },
      },
      select: { resourceId: true, jamMulai: true, jamSelesai: true },
    });

    const lines = matched.slice(0, 5).map((r) => {
      const slots = bookingsOnDate
        .filter((b) => b.resourceId === r.id)
        .map((b) => `${b.jamMulai}–${b.jamSelesai}`);
      const slotInfo =
        slots.length === 0
          ? "Kosong seharian"
          : `Terisi: ${slots.join(", ")}`;
      const tipe = TIPE_RUANG.find((t) => t.value === r.tipe)?.label ?? r.tipe;
      return `• ${r.nama} (${tipe}, maks ${r.kapasitas} orang) — ${slotInfo}`;
    });

    const actions: Action[] = [];
    if (user.roleNama === "peminjam") {
      actions.push({
        label: `Pinjam ${matched[0].nama}`,
        to: `/ajukan?ruang=${matched[0].id}&tanggal=${targetTgl}`,
      });
    }
    actions.push({
      label: `Cek Kalender (${matched[0].kode})`,
      to: `/kalender?ruang=${matched[0].id}&tanggal=${targetTgl}`,
    });

    const noteH2 =
      targetTgl < palingCepat
        ? `\n\nCatatan: Pengajuan baru minimal 2 hari kerja sebelum acara (paling cepat ${formatTglID(palingCepat)}).`
        : "";

    return ctx.json({
      reply:
        `Rekomendasi ruang${minCap > 0 ? ` untuk ≥${minCap} peserta` : ""} pada ${formatTglID(targetTgl)}:\n` +
        lines.join("\n") +
        noteH2,
      actions,
      suggestions: ["Syarat pinjam ruang", "Cek status pengajuan saya"],
    });
  }

  // 4. Default / Sapaan ramah Romi
  const roleChips: Record<string, string[]> = {
    peminjam: [
      "Ruang yang kosong untuk lusa",
      "Cari ruang kapasitas 50 orang",
      "Cek status pengajuan saya",
      "Kapan paling cepat bisa pinjam?",
    ],
    kemahasiswaan: [
      "Ada berapa antrean menunggu?",
      "Ruang apa saja yang tersedia?",
      "Aturan pengajuan ruang",
    ],
    ga: [
      "Ada berapa antrean menunggu?",
      "Ruang apa saja yang tersedia?",
      "Aturan di luar jam kerja",
    ],
    satpam: [
      "Jadwal ruang hari ini",
      "Ruang apa saja yang tersedia?",
    ],
    admin: [
      "Ruang apa saja yang tersedia?",
      "Aturan pengajuan ruang",
    ],
  };

  return ctx.json({
    reply:
      `Hai ${user.nama.split(" ")[0]}! Aku Romi, asisten digital ROOMIE 👋\n` +
      `Aku bisa bantu cek ruang kosong, cari ruang sesuai jumlah peserta, cek aturan peminjaman (paling cepat ${formatTglID(palingCepat)}), atau cek status/antreanmu. Pilih topik di bawah atau ketik langsung ya!`,
    actions:
      user.roleNama === "peminjam"
        ? [
            { label: "Katalog Ruang", to: "/ruang" },
            { label: "Ajukan Peminjaman", to: "/ajukan" },
          ]
        : [{ label: "Buka Kalender", to: "/kalender" }],
    suggestions: roleChips[user.roleNama] ?? roleChips.peminjam,
  });
});
