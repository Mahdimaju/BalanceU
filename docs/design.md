# Design System & UI/UX Specification: BalanceU

**Dokumen Desain Antarmuka, Alur Pengguna, dan Sistem Visual**

---

## 1. Filosofi Desain (Design Philosophy)

Karena target pengguna **BalanceU** adalah mahasiswa yang sedang mengalami kelelahan kognitif (*burnout*), kurang tidur, dan tekanan tenggat waktu, antarmuka harus menerapkan prinsip berikut:

1. **Low Cognitive Load (Beban Kognitif Rendah):** Hindari dasbor yang penuh angka rumit. Gunakan indikator visual yang langsung terbaca dalam 3 detik (warna zona, *progress bar*, dan satu aksi utama per kartu).
2. **Empathetic & Non-Judgmental (Empatik & Tidak Menghakimi):** Gunakan bahasa yang menenangkan. Saat pengguna berada di zona merah, tampilkan pesan suportif (*"Bebanmu sedang terlalu berat minggu ini, mari kita kurangi bersama"*), bukan pesan bernada menyalahkan.
3. **Mobile-First & Late-Night Friendly:** Mahasiswa sering mengakses aplikasi di malam hari lewat ponsel. Desain harus responsif (PWA-ready) dan mendukung **Dark Mode** secara bawaan agar nyaman di mata.

---

## 2. Sistem Visual (Visual Identity & Tokens)

### 2.1. Palet Warna (Color Palette)

| Peran Warna | Light Mode (Hex) | Dark Mode (Hex) | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Primary (Calm Indigo)** | `#4F46E5` | `#6366F1` | Tombol aksi utama (CTA), tautan aktif, sorotan fokus |
| **Background Base** | `#F8FAFC` | `#0F172A` | Latar belakang utama halaman |
| **Surface / Card** | `#FFFFFF` | `#1E293B` | Kartu konten, modal, navigasi |
| **Text Primary** | `#0F172A` | `#F8FAFC` | Judul, angka utama, teks isi |
| **Text Muted** | `#64748B` | `#94A3B8` | Label sekunder, keterangan waktu, *placeholder* |
| **Status: Aman (Safe)** | `#10B981` | `#34D399` | Zona kapasitas $< 45$ jam/minggu, tidur $\ge 6,5$ jam |
| **Status: Waspada (Warning)** | `#F59E0B` | `#FBBF24` | Zona kapasitas $45 - 55$ jam/minggu, tidur $5 - 6$ jam |
| **Status: Kritis (Burnout)** | `#EF4444` | `#F87171` | Zona kapasitas $> 55$ jam/minggu atau *Burnout Alert* |

### 2.2. Tipografi (Typography)
* **Font Utama:** `Plus Jakarta Sans` (untuk *heading* agar terasa modern dan ramah) dipadukan dengan `Inter` (untuk teks isi dan angka tabel agar mudah dibaca).
* **Skala Tipografi:**
  * `Display / Metric`: 32px, Bold (untuk angka total jam kerja/tidur).
  * `H1 (Page Title)`: 24px, SemiBold.
  * `H2 (Section / Card Title)`: 18px, SemiBold.
  * `Body`: 14px–16px, Regular (Line-height `1.6`).
  * `Caption / Badge`: 12px, Medium.

### 2.3. Spacing & Radius
* **Grid System:** 12-kolom (Desktop), 4-kolom (Mobile), dengan *gutter* `16px`–`24px`.
* **Border Radius:** `12px` (`rounded-xl`) untuk kartu utama, `8px` (`rounded-lg`) untuk tombol dan input, `9999px` (`rounded-full`) untuk *badge* status.

---

## 3. Arsitektur Informasi & Navigasi (Information Architecture)

### Struktur Menu Utama
* **Desktop:** Sidebar tetap di sisi kiri (lebar `240px`) + Header ringkas di atas.
* **Mobile:** Bottom Navigation Bar (5 ikon utama) agar mudah dijangkau satu ibu jari.

1. **Beranda (Radar):** Ringkasan zona kapasitas, *Daily Check-in*, dan grafik tren tidur 7 hari.
2. **Prioritas (Crisis):** Matriks keputusan saat tenggat waktu bertabrakan.
3. **Negosiasi (Templates):** Kumpulan templat pesan WhatsApp/Email siap salin.
4. **Simulasi (Tradeoff):** Kalkulator keseimbangan finansial vs jam tidur.
5. **Kampus (Support):** Direktori layanan konseling, DPA, dan keringanan UKT.

---

## 4. Alur Pengguna Utama (Key User Flows)

### 4.1. Alur 10-Second Daily Check-in
`Buka Aplikasi` $\rightarrow$ `Banner Check-in di Beranda` $\rightarrow$ `Geser Slider Jam Tidur (contoh: 4.5 jam)` $\rightarrow$ `Pilih Ikon Mood/Stres (1–5)` $\rightarrow$ `Klik Simpan` $\rightarrow$ `Sistem Memperbarui Zona Kapasitas & Menampilkan Saran Singkat`.

### 4.2. Alur Penanganan Krisis (Burnout Alert $\rightarrow$ Aksi)
`Terdeteksi Zona Merah` $\rightarrow$ `Banner Darurat Muncul ("Aktifkan Mode Krisis")` $\rightarrow$ `Masuk ke Crisis Prioritizer` $\rightarrow$ `Input 3 Tugas Mendesak` $\rightarrow$ `Lihat Rekomendasi (Fokus / Delegasi / Negosiasi)` $\rightarrow$ `Klik "Buat Pesan Negosiasi"` $\rightarrow$ `Otomatis Buka Templat WhatsApp untuk Klien/HIMA` $\rightarrow$ `Salin & Kirim`.

---

## 5. Spesifikasi Tata Letak Layar (Screen Wireframes)

### 5.1. Layar Beranda: Capacity & Burnout Radar
* **Top Alert Banner (Kondisional):** Hanya muncul jika status **Kritis**. Berwarna merah lembut dengan tombol cepat *"Bantu Saya Pilih Prioritas"*.
* **Hero Card (Capacity Gauge):**
  * Visualisasi *semi-circle gauge* atau *progress bar* besar menunjukkan rasio beban saat ini (misal: `58 / 45 Jam per Minggu`).
  * Pecahan kategori di bawahnya: Akademik (`28j`), Organisasi (`15j`), Freelance (`15j`).
* **Quick Check-in Widget:**
  * Input cepat jam tidur semalam + 5 tombol emoji tingkat stres.
* **Trend Chart (Recharts):**
  * Grafik garis ganda (*dual-axis* sederhana) membandingkan **Jam Tidur** vs **Tingkat Stres** dalam 7 hari terakhir.

### 5.2. Layar Crisis Prioritizer
* **Form Input Ringkas (Modal/Drawer):** Judul tugas, tenggat waktu, *slider* Dampak Akademik (1–5), *slider* Dampak Finansial (1–5), dan *toggle* "Bisa Didelegasikan?".
* **Hasil Pengelompokan (4 Kartu Aksi):**
  1. **🔥 Kerjakan Sekarang (Fokus):** Tugas dengan dampak akademik/kelulusan tertinggi (contoh: *Revisi Proposal Metpen*).
  2. **🤝 Negosiasi Tenggat:** Tugas penting tapi masih bisa dinegosiasikan (contoh: *Jadwal Konten Klien UMKM*).
  3. **👥 Delegasikan:** Tugas organisasi yang bisa dibagi ke tim/pengurus inti (contoh: *Perizinan Ruangan HIMA*).
  4. **⏸️ Tunda / Lepas:** Aktivitas berprioritas rendah.
* Setiap kartu memiliki tombol aksi langsung (misal: *"Buka Templat Negosiasi"*).

### 5.3. Layar Smart Boundary & Negotiation Templates
* **Filter Tabs:** `Dosen` | `Organisasi (HIMA)` | `Klien Freelance`.
* **Daftar Skenario:** Misal *"Minta Perpanjangan Revisi"*, *"Delegasi Tugas Acara"*, *"Reschedule Jadwal Konten"*.
* **Interactive Preview Card:**
  * Menampilkan teks pesan dengan variabel yang bisa diedit langsung (contoh: `[Nama Dosen]`, `[Tanggal Baru]`).
  * Tombol **"Salin Teks"** dan **"Buka di WhatsApp"**.

### 5.4. Layar Financial-Time Tradeoff Calculator
* **Panel Kiri (Input):** Target biaya hidup bulanan (Kos + Makan) vs Pemasukan (Orang tua + daftar klien *freelance*).
* **Panel Kanan (Simulasi Interaktif):**
  * Daftar *toggle switch* untuk setiap klien *freelance* atau peran organisasi.
  * Saat pengguna mematikan *toggle* `Klien UMKM B`, sistem langsung memperbarui dua indikator besar:
    * **Dampak Finansial:** `-Rp 750.000 / bulan` (Status: *Masih menutup biaya kos* atau *Defisit Rp 200.000*).
    * **Waktu Kembali:** `+8 jam / minggu` (Estimasi tidur naik dari `4,5 jam` ke `5,7 jam/hari`).

### 5.5. Layar Campus Support Hub
* **Kartu Akses Cepat:**
  * **Konseling Psikologi Kampus:** Jam layanan, tombol booking/WhatsApp, dan badge *"Gratis & Rahasia"*.
  * **Keringanan / Cicilan UKT:** Daftar syarat dokumen (surat penurunan omzet orang tua, dll.) dan tautan portal akademik.
  * **Konsultasi DPA:** Tombol *"Ekspor Ringkasan Beban (PDF)"* untuk dibawa saat menemui Dosen Pembimbing Akademik.

---

## 6. Standar Komponen & Aksesibilitas (Accessibility)

* **Kontras Warna:** Memenuhi standar **WCAG 2.1 AA** (rasio kontras teks minimal `4.5:1`).
* **Indikator Non-Warna:** Status zona (Aman/Waspada/Kritis) tidak hanya mengandalkan warna, tetapi selalu disertai ikon dan label teks jelas.
* **Empty States:** Saat pengguna baru pertama kali masuk dan belum mengisi komitmen, tampilkan ilustrasi ringan dengan tombol *"Mulai Hitung Beban Semester Ini (2 Menit)"*.
* **Loading States:** Gunakan *skeleton loader* halus pada grafik dan kartu ringkasan agar transisi tidak terasa patah.