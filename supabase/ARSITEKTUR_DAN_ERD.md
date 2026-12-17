# Arsitektur Database Supabase & Alur Data ROOMIE

Dokumen ini menjelaskan **skema database PostgreSQL (Supabase)** yang terdiri dari **16 tabel** serta **diagram alur data end-to-end** untuk sistem **ROOMIE**.

---

## 1. Entity-Relationship Diagram (ERD) — 16 Tabel Supabase

```mermaid
erDiagram
    Role ||--o{ User : "memiliki"
    Unit ||--o{ User : "menaungi"
    User ||--o{ Session : "membuka"
    User ||--o{ Booking : "mengajukan (pemohonId)"
    User ||--o{ BookingApproval : "memutuskan (approverId)"
    User ||--o{ UsageLog : "mencatat (petugasId)"
    User ||--o{ Notification : "menerima"
    User ||--o{ AuditLog : "terekam"

    Resource ||--o{ Booking : "dipinjam"
    Resource ||--o{ ResourceFacility : "memiliki"
    Facility ||--o{ ResourceFacility : "tersedia di"
    Facility ||--o{ BookingFacility : "diminta pada"

    Booking ||--o{ BookingFacility : "memakai"
    Booking ||--o{ BookingDocument : "melampirkan"
    Booking ||--o{ BookingApproval : "melewati 2 tahap"
    Booking ||--o| UsageLog : "log aktual"
    Booking ||--o{ Notification : "memicu"

    Role {
        int id PK
        string nama UK
    }
    Unit {
        int id PK
        string nama
        string tipe
    }
    User {
        int id PK
        int roleId FK
        int unitId FK
        string nama
        string nimNip UK
        string email UK
        string noHp
        string jabatan
        string passwordHash
        int isActive
        datetime createdAt
    }
    Session {
        string id PK
        int userId FK
        datetime expiresAt
        datetime createdAt
    }
    Resource {
        int id PK
        string kode UK
        string nama
        string tipe
        string gedung
        string lantai
        int kapasitas
        int isActive
    }
    Facility {
        int id PK
        string nama UK
        string satuan
    }
    ResourceFacility {
        int resourceId PK
        int facilityId PK
        int jumlah
    }
    Booking {
        int id PK
        string kodeBooking UK
        int pemohonId FK
        int resourceId FK
        string judulKegiatan
        string jenisKegiatan
        int jumlahPeserta
        string penanggungJawab
        string tanggal
        string jamMulai
        string jamSelesai
        int diLuarJamKerja
        string status
        datetime ketentuanDisetujuiAt
    }
    BookingFacility {
        int bookingId PK
        int facilityId PK
        int jumlah
        string keterangan
    }
    BookingDocument {
        int id PK
        int bookingId FK
        string namaFile
        string path
        string mime
    }
    BookingApproval {
        int id PK
        int bookingId FK
        int tahap
        int approverId FK
        string keputusan
        string alasan
        datetime decidedAt
    }
    UsageLog {
        int id PK
        int bookingId UK
        int petugasId FK
        datetime checkInAt
        datetime checkOutAt
        string kondisi
        int kunciDikembalikan
        int perangkatDimatikan
    }
    Notification {
        int id PK
        int userId FK
        int bookingId FK
        string judul
        string pesan
        int isRead
    }
    AuditLog {
        int id PK
        int userId FK
        string aksi
        string tabel
        int recordId
        string detail
    }
    Holiday {
        string tanggal PK
        string keterangan
    }
    Setting {
        string kunci PK
        string nilai
    }
```

---

## 2. Alur Arsitektur & Aliran Data

```mermaid
flowchart TD
    subgraph CLIENT["1. Lapisan Pengguna (Frontend Next.js)"]
        HP["Peminjam & Satpam (Mode HP)"]
        LAPTOP["Kemahasiswaan, GA, Admin (Mode Laptop)"]
        ROMI["Asisten AI Romi (Tanya Jadwal & Syarat)"]
    end

    subgraph API["2. Lapisan Server & Validasi (Next.js API Routes)"]
        AUTH["/api/auth/* (Login, Daftar, Cookie roomie_sid)"]
        BOOK["/api/booking/* (Ajukan, Batal, QR, Dokumen)"]
        APPR["/api/persetujuan & /keputusan (Tahap 1 & 2)"]
        GUARD["/api/satpam/* (Cari Kode, Check-in, Check-out)"]
        ASK["/api/asisten (Cek Ruang Kosong & Status Real-Time)"]
        REP["/api/laporan/* & /api/admin/* (Rekap CSV & Master)"]
        RULES["rules.ts + booking.ts (BR-01 s/d BR-14 + Mutex Transaksi)"]
    end

    subgraph DB["3. Lapisan Database (Supabase PostgreSQL)"]
        POOL["Supabase Connection Pooler (Port 6543 / 5432)"]
        MASTER[("Master: Role, Unit, User, Session, Resource, Facility, Holiday, Setting")]
        TRANS[("Transaksi: Booking, BookingFacility, BookingDocument, BookingApproval, UsageLog")]
        LOG[("Pelacakan: Notification & AuditLog")]
        TRIG["DB Trigger: trg_booking_prevent_overlap & trg_booking_audit_status"]
    end

    HP -->|"HTTPS JSON + Cookie HttpOnly"| AUTH
    HP --> BOOK
    HP --> GUARD
    HP --> ASK
    LAPTOP --> AUTH
    LAPTOP --> APPR
    LAPTOP --> REP
    ROMI --> ASK

    BOOK --> RULES
    APPR --> RULES
    GUARD --> RULES

    AUTH -->|"Prisma ORM"| POOL
    RULES -->|"Atomic $transaction"| POOL
    ASK -->|"Read-only Query"| POOL
    REP -->|"Agregasi & Ekspor CSV"| POOL

    POOL --> MASTER
    POOL --> TRANS
    POOL --> LOG
    TRANS -->|"Otomatis saat INSERT/UPDATE"| TRIG
    TRIG -->|"Tolak jika bentrok (BENTROK_JADWAL)"| TRANS
    TRIG -->|"Catat riwayat perubahan status"| LOG
```

---

## 3. Alur Data Siklus Peminjaman

```mermaid
flowchart LR
    A["1. Peminjam Ajukan Ruang"] -->|"BR-01 H-2, BR-10 Kapasitas, BR-02 Anti-Bentrok"| B["INSERT Booking (menunggu_kemahasiswaan) + 2 BookingApproval + Notification"]
    B --> C["2. Kemahasiswaan (Tahap 1)"]
    C -->|"Setuju"| D["UPDATE Booking -> menunggu_ga + Notif ke GA"]
    C -->|"Tolak + Alasan"| X["UPDATE Booking -> ditolak (Slot Terbuka Lagi)"]
    D --> E["3. GA / Sarpras (Tahap 2)"]
    E -->|"Setuju"| F["UPDATE Booking -> disetujui + Terbit QR Code + Notif Peminjam & Satpam"]
    E -->|"Tolak + Alasan"| X
    F --> G["4. Satpam Check-in"]
    G -->|"INSERT UsageLog (checkInAt)"| H["UPDATE Booking -> berlangsung"]
    H --> I["5. Satpam Check-out"]
    I -->|"Checklist Kunci, Proyektor/AC, Kondisi"| J["UPDATE UsageLog + Booking -> selesai + AuditLog"]
```
