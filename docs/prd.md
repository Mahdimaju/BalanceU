# Product Requirements Document (PRD): BalanceU
**Platform Manajemen Kapasitas, Prioritas, & Kesejahteraan Mahasiswa**

---

## 1. Ringkasan Eksekutif (Executive Summary)
**BalanceU** adalah aplikasi web *fullstack* yang dirancang khusus untuk mahasiswa dengan beban ganda (akademik, organisasi, dan pekerjaan paruh waktu/*freelance*). Berdasarkan studi kasus **Raka Pratama**, banyak mahasiswa mengalami *burnout*, penurunan IPK, dan krisis kesehatan mental bukan karena kurangnya kemampuan, melainkan karena ketidakmampuan memvisualisasikan batas kapasitas diri, menentukan prioritas saat krisis, serta mengomunikasikan batasan (*boundary setting*) secara profesional.

BalanceU bertindak sebagai asisten strategis yang menghitung beban energi harian, membantu pengambilan keputusan prioritas berbasis dampak, menyediakan templat komunikasi negosiasi, dan menghubungkan mahasiswa dengan fasilitas dukungan kampus.

---

## 2. Pernyataan Masalah (Problem Statement)
Merujuk pada kasus Raka Pratama (mahasiswa semester 6), masalah utama yang harus diselesaikan meliputi:
1. **Overload Tak Terukur:** Mahasiswa menerima beban 22 SKS, jabatan inti HIMA, dan 2 klien *freelance* tanpa menyadari total jam kerja yang dibutuhkan melebihi kapasitas biologis (tidur turun ke 3,5–4,5 jam).
2. **Kelumpuhan Keputusan Saat Krisis (Decision Paralysis):** Saat tiga tenggat waktu (proposal skripsi, event HIMA, dan klien UMKM) bertabrakan, mahasiswa bingung menentukan mana yang harus dipertahankan, didelegasikan, atau dilepas.
3. **Kesulitan Menetapkan Batasan:** Rasa takut dicap tidak bertanggung jawab membuat mahasiswa enggan bernegosiasi dengan dosen, rekan organisasi, atau klien.
4. **Keterputusan dengan Dukungan Kampus:** Mahasiswa sering tidak tahu cara mengakses layanan konseling, Dosen Pembimbing Akademik (DPA), atau skema keringanan UKT saat kondisi finansial memburuk.

---

## 3. Target Pengguna & Persona
* **Persona Utama:** Mahasiswa Rantau / Pekerja Paruh Waktu (Usia 19–23 tahun).
  * *Kebutuhan:* Menjaga IPK tetap aman, memenuhi biaya hidup bulanan, tetap aktif berorganisasi untuk portofolio magang, namun tanpa mengorbankan kesehatan fisik/mental.
* **Persona Sekunder (Opsional/Fase 2):** Dosen Pembimbing Akademik (DPA) & Unit Konseling Kampus untuk pemantauan dini (*early warning*).

---

## 4. Fitur Utama (Core Features & Functional Requirements)

### 4.1. Capacity & Burnout Radar (Pelacak Beban & Energi)
* **Input Komitmen:** Pengguna memasukkan jadwal SKS (otomatis dikonversi ke estimasi jam belajar mandiri), jam kerja *freelance*, dan estimasi jam organisasi per minggu.
* **Sleep & Mood Check-in:** Pencatatan singkat (10 detik/hari) terkait jam tidur dan tingkat stres (skala 1–5).
* **Indikator Zona Kapasitas:**
  * 🟢 **Aman (< 45 jam/minggu, tidur $\ge$ 6,5 jam)**
  * 🟡 **Waspada (45–55 jam/minggu, tidur 5–6 jam)**
  * 🔴 **Kritis / Burnout Alert (> 55 jam/minggu atau tidur < 5 jam selama 3 hari berturut-turut)**

### 4.2. Crisis Prioritizer (Matriks Keputusan Dampak)
* Saat tenggat waktu bertabrakan, pengguna dapat memasukkan daftar tugas krisis.
* Sistem menghitung skor prioritas berdasarkan 3 bobot: **Dampak Akademik/Kelulusan**, **Dampak Finansial (Biaya Hidup)**, dan **Fleksibilitas Delegasi**.
* **Output Rekomendasi:** Kategori aksi yang jelas: *Kerjakan Sekarang (Fokus)*, *Negosiasi Tenggat*, *Delegasikan*, atau *Lepas Sementara*.

### 4.3. Smart Boundary & Negotiation Templates
* Generator pesan profesional (untuk WhatsApp & Email) yang dapat disesuaikan dengan konteks:
  * Meminta perpanjangan waktu atau bimbingan intensif ke Dosen.
  * Mendelegasikan tugas atau mengajukan pengunduran diri terhormat ke Ketua HIMA.
  * Menegosiasikan jadwal unggah konten (*reschedule*) ke klien UMKM tanpa kehilangan kontrak.

### 4.4. Financial-Time Tradeoff Calculator
* Mencatat biaya hidup wajib (kos, makan, transportasi) vs pemasukan (kiriman orang tua + *freelance*).
* Menampilkan simulasi: *"Jika saya melepas 1 klien UMKM, berapa defisit bulanan saya dan berapa jam waktu tidur yang kembali?"*

### 4.5. Campus Support Hub
* Direktori terpusat berisi tautan cepat dan prosedur pengajuan:
  * Layanan Konseling Psikologi Kampus.
  * Pengajuan Keringanan/Cicilan UKT.
  * Jadwal konsultasi Dosen Pembimbing Akademik (DPA).

---

## 5. Arsitektur Teknis (Fullstack Web Plan)

### 5.1. Rekomendasi Tech Stack
* **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS + Lucide Icons + Recharts (untuk grafik tren jam tidur & beban mingguan).
* **Backend:** Next.js API Routes / Server Actions (monorepo agar pengembangan cepat dan terintegrasi).
* **Database:** PostgreSQL (via Supabase atau Neon) dengan **Prisma ORM**.
* **Authentication:** NextAuth.js / Auth.js (Login dengan Google / Email Kampus).
* **Deployment:** Vercel (Frontend & API) + Supabase (Database).

### 5.2. Skema Database Inti (Relational Model)
1. **`users`**: `id`, `name`, `email`, `university`, `semester`, `monthly_budget_target`, `created_at`
2. **`commitments`**: `id`, `user_id`, `title`, `category` (`ACADEMIC` | `ORGANIZATION` | `FREELANCE`), `weekly_hours`, `monthly_income` (nullable), `is_active`
3. **`tasks`**: `id`, `user_id`, `commitment_id`, `title`, `deadline`, `academic_impact` (1-5), `financial_impact` (1-5), `can_delegate` (boolean), `priority_score`, `status`
4. **`daily_checkins`**: `id`, `user_id`, `date`, `sleep_hours`, `stress_level` (1-5), `notes`
5. **`templates`**: `id`, `target_role` (`LECTURER` | `ORG_LEADER` | `CLIENT`), `scenario`, `subject`, `body_text`

### 5.3. API Endpoints Utama
* `GET /api/dashboard/summary` — Mengambil status zona kapasitas, total jam komitmen, dan tren tidur 7 hari terakhir.
* `POST /api/commitments` — Menambah/mengubah beban SKS, organisasi, atau klien.
* `POST /api/tasks/prioritize` — Menghitung skor prioritas dan mengembalikan rekomendasi aksi krisis.
* `POST /api/checkins` — Menyimpan data jam tidur dan stres harian.
* `GET /api/templates?role=...` — Mengambil templat pesan negosiasi.

---

## 6. Roadmap Pengembangan (MVP ke Produksi)

| Fase | Target Waktu | Ruang Lingkup (Deliverables) |
|---|---|---|
| **Fase 1: MVP** | Minggu 1–3 | Auth, Dashboard Capacity Radar, Input Komitmen, Daily Sleep/Stress Check-in, Crisis Prioritizer dasar. |
| **Fase 2: Enhancement** | Minggu 4–5 | Smart Negotiation Templates, Financial-Time Tradeoff Calculator, Notifikasi *Burnout Alert*. |
| **Fase 3: Integrasi** | Minggu 6–8 | Campus Support Hub, Ekspor laporan beban untuk konsultasi DPA/Konselor, PWA (Mobile-friendly). |

---

## 7. Metrik Keberhasilan (Success Metrics / KPI)
* **Retensi Mingguan:** $\ge 60\%$ pengguna aktif melakukan *check-in* minimal 4 kali seminggu.
* **Dampak Kesejahteraan:** Peningkatan rata-rata jam tidur pengguna dari zona kritis (< 5 jam) ke zona aman ($\ge 6,5$ jam) dalam 30 hari.
* **Penyelesaian Krisis:** $\ge 75\%$ pengguna menggunakan fitur *Crisis Prioritizer* atau *Negotiation Templates* saat berada di zona merah.