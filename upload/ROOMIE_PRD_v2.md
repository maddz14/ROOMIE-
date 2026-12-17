# PRD ROOMIE v2.0: Redesain Pengalaman Mobile-First & Konsol Operator Kampus

**Versi:** 2.0 | **Tanggal:** 17 Desember 2026 | **Basis:** ROOMIE v1.0 (Formulir CWE-FORM)
**Studi Kasus:** Politeknik Kelapa Sawit Citra Widya Edukasi

---

## 1. Latar Belakang & Tujuan Redesain v2.0

ROOMIE v1.0 telah memiliki seluruh fondasi backend, aturan bisnis (`BR-01` s/d `BR-14`), dan alur persetujuan dua tahap yang solid. Namun pada penggunaan nyata di kampus terdapat dua pola perangkat yang sangat berbeda:

1. **Pengguna Lapangan (Mahasiswa / Peminjam & Satpam)** mayoritas mengakses ROOMIE lewat **HP (layar 360–430 px)** untuk mencari ruang kosong, mengajukan peminjaman cepat, melacak status, menunjukkan QR, dan melakukan check-in/out.
2. **Operator Kampus (Kemahasiswaan, GA/Sarpras, dan Admin)** mayoritas mengakses ROOMIE lewat **Laptop / Desktop (1024–1440 px+)** untuk memeriksa antrean persetujuan, melihat dokumen pendukung, merekap laporan CSV, serta mengelola data master ruang dan pengguna.

**Tujuan v2.0:**
- Menyederhanakan alur dan kepadatan visual agar terasa **ringan, modern, dan ramah** (dengan kehadiran maskot **Romi**), **tanpa menghilangkan satu pun fitur, validasi, maupun aturan bisnis v1.0**.
- Menyatukan identitas warna dari **logo resmi**, **maskot Romi**, dan **referensi UI dashboard modern** (Ocean Navy + Sky Ice + Vibrant Teal).

---

## 2. Prinsip Desain & Identitas Visual

### 2.1 Palet Warna Resmi ROOMIE v2.0

| Peran Warna | Kode Hex | Penggunaan |
|---|---|---|
| **Canvas Latar (Ice Slate)** | `#F3F7FC` | Latar utama aplikasi yang bersih dan nyaman di mata |
| **Permukaan Kartu** | `#FFFFFF` | Kartu konten dengan border lembut `#DCE7F5` dan radius `16px–20px` |
| **Spotlight Sky Wash** | `#E8F3FF` → `#F4F9FF` | Latar lembut kartu sapaan maskot dan pill aktif |
| **Primary CTA (Midnight Navy)** | `#081B33` (hover `#0F3460`) | Tombol aksi utama berbentuk pill/rounded tegas dengan kontras tinggi |
| **Brand Accent (Ocean Teal)** | `#0E6BA8` → `#00A896` | Gradien kartu sorotan operator, penanda aktif, dan fokus |
| **Aksen Maskot (Warm Gold)** | `#F5B942` | Sorotan halus pencapaian/status disetujui (mengikuti lencana Romi) |
| **Teks Utama & Sekunder** | `#0F172A` / `#475569` | Keterbacaan minimal WCAG AA (≥ 4.5:1) |

### 2.2 Sistem Tipografi & Ergonomi
- **Font:** `Plus Jakarta Sans` (untuk heading & angka KPI yang ramah-modern) dipadukan dengan `Inter` / sistem UI untuk teks isi dan tabel.
- **Target Sentuh Mobile:** Minimal `44×44 px` untuk semua tombol, tab filter, dan item navigasi bawah.
- **Aksesibilitas:** Semua tombol ikon memiliki `aria-label`, indikator fokus keyboard jelas, dan menghormati `prefers-reduced-motion`.

---

## 3. Integrasi Maskot "Romi"

Maskot resmi **Romi** (file transparan `.webp` di `public/mascot/`) ditempatkan secara bermakna agar membantu pengguna memahami status tanpa menambah kebisingan:

| Aset Maskot | Lokasi Penempatan | Fungsi UX |
|---|---|---|
| `romi-welcome.webp` | Halaman Masuk (Login/Daftar) & Kartu Sapaan Beranda | Menyambut pengguna dengan balon kata kontekstual (jumlah pengajuan aktif / antrean menunggu) |
| `romi-search.webp` | Empty State (Ruang, Pengajuan Saya, Kalender kosong, Antrean kosong, Pencarian Satpam) | Mengubah layar kosong menjadi ramah dan memberi tombol tindakan cepat |
| `romi-success.webp` | Layar Sukses Pengajuan (`Ajukan`), Status Disetujui (`DetailPengajuan`), & Antrean Persetujuan Habis | Memberi penguatan positif saat proses berhasil atau tugas operator selesai |

---

## 4. Arsitektur Ganda (Dual-Experience)

### 4.1 Mode HP (Peminjam & Satpam)
- **Navigasi Bawah Tetap (Maks. 5 Item):** Beranda, Ruang, Tombol Utama **Ajukan**, Pengajuan, Profil (untuk peminjam) atau Hari Ini, Kalender, Notifikasi, Profil (untuk satpam).
- **Beranda Peminjam ala Kartu Fokus:**
  1. Sapaan waktu WIB (*Selamat pagi/siang/sore*) + nama + tanggal hari ini + badge notifikasi.
  2. **Spotlight Card Maskot Romi** dengan balon pesan status (mis. *"Ada 1 pengajuan menunggu disetujui"* atau *"Siap pinjam ruang hari ini?"*), 2 pill metrik ringkas (*Menunggu* & *Disetujui*), dan 1 tombol besar `#081B33` **Ajukan Peminjaman**.
  3. Daftar singkat *Jadwal Terdekat* dengan akses 1-ketuk ke detail & QR Code.
- **Formulir 4 Langkah Lebih Ringan:** Stepper ringkas, validasi ketersediaan real-time, saran jam kosong yang bisa langsung diklik, dan ringkasan jelas sebelum menyetujui 9 ketentuan.

### 4.2 Mode Laptop / Desktop (Operator Kemahasiswaan, GA, Admin)
- **Left Sidebar Navigation Rail (`lg:` ke atas):** Navigasi samping tetap (`240px`) dengan logo ROOMIE, lencana peran (*Kemahasiswaan*, *GA/Sarpras*, *Administrator*), menu utama, serta kartu profil singkat di bawah — membebaskan area kerja utama agar lebih lega.
- **Beranda Konsol Operator:**
  - Kartu sorotan bergradien Ocean-Teal (*Antrean Menunggu Keputusan* / *Ringkasan Bulan Ini*) + kartu KPI sejajar (`2–4` kolom).
  - Daftar antrean prioritas dengan penanda khusus **"Di luar jam kerja"** yang mencolok untuk GA.
- **Halaman Persetujuan, Laporan, & Admin:**
  - Layout luas untuk memindai tabel, dokumen lampiran, filter tanggal, ekspor CSV, serta pengelolaan ruang/fasilitas/pengguna tanpa kehilangan satu pun fitur kontrol.

---

## 5. Fitur & Aturan Bisnis yang Tetap Wajib Terjaga 100%

Seluruh spesifikasi inti dari **PRD ROOMIE v1.0** tetap berlaku penuh dan tidak dikurangi:
- **Peran & Hak Akses:** `peminjam`, `kemahasiswaan`, `ga`, `satpam`, `admin` (termasuk 5 akun demo `Roomie123!`).
- **Aturan Bisnis (`BR-01` s/d `BR-14`):** Minimal 2 hari kerja, anti double-booking (level aplikasi & DB), penanda di luar jam kerja/akhir pekan/libur, persetujuan 9 ketentuan, checklist check-out Satpam (kunci, perangkat, kondisi + alasan kerusakan), pembatalan min. H-1, kapasitas ruang, dan zona waktu **Asia/Jakarta (WIB)**.
- **Alur Status:** `menunggu_kemahasiswaan` → `menunggu_ga` → `disetujui` → `berlangsung` → `selesai` (serta `ditolak` dengan alasan min. 5 karakter, dan `dibatalkan`).
- **Cetak Bukti (`CWE-FORM`):** Halaman cetak bersih (`@media print`) dengan kop logo resmi, 9 ketentuan, pengesahan 2 tahap, dan QR Code.
- **Database:** Mendukung **SQLite** (lokal) dan **Supabase PostgreSQL** (`supabase/schema.sql` & `supabase/seed.sql`).

---

## 6. Kriteria Selesai Redesain v2.0

1. Seluruh halaman (`Masuk`, `Beranda`, `Ruang`, `Kalender`, `Ajukan`, `PengajuanSaya`, `DetailPengajuan`, `Persetujuan`, `Satpam`, `Notifikasi`, `Laporan`, `Admin`, `Profil`, `CetakBukti`) konsisten memakai palet v2.0.
2. Maskot `romi-welcome.webp`, `romi-search.webp`, dan `romi-success.webp` tampil bersih tanpa kotak background.
3. Mobile (`375px–390px`) bebas scroll horizontal dengan target sentuh nyaman; Desktop (`1024px–1440px`) nyaman untuk operator dengan sidebar rail.
4. `npm run build` / typecheck berjalan bersih dan server web merespons `200 OK` tanpa error runtime.
