import type { NegotiationTemplate, TemplateRole } from "./types";

export const NEGOTIATION_TEMPLATES: NegotiationTemplate[] = [
  {
    id: "tpl-lecturer-extension",
    targetRole: "LECTURER",
    scenario: "Minta perpanjangan waktu revisi proposal atau tugas",
    channel: "Email",
    subject: "Permohonan Penyesuaian Tenggat [Nama Tugas] - [Nama Kamu]",
    bodyText: `Selamat pagi/siang Bapak/Ibu [Nama Dosen],

Perkenalkan, saya [Nama Kamu] ([NIM]) dari kelas [Mata Kuliah]. Saat ini saya sudah menyelesaikan sekitar [Progres Saat Ini] dari [Nama Tugas].

Dalam minggu ini jadwal akademik dan komitmen proyek saya sedang bertumpuk, sehingga saya ingin mengajukan permohonan perpanjangan waktu pengumpulan hingga [Tanggal Baru] pukul [Jam Baru]. Tambahan waktu ini akan saya gunakan untuk memastikan kualitas analisis dan kelengkapan referensi tetap sesuai standar Bapak/Ibu.

Sebagai bentuk komitmen, saya lampirkan draf progres terkini apabila Bapak/Ibu berkenan meninjau lebih dulu. Terima kasih banyak atas waktu dan kebijaksanaan Bapak/Ibu.

Hormat saya,
[Nama Kamu]`,
    variables: [
      { key: "Nama Dosen", label: "Nama Dosen", placeholder: "Bapak/Ibu Pembimbing" },
      { key: "Nama Kamu", label: "Nama Kamu", placeholder: "Nama lengkap kamu" },
      { key: "NIM", label: "NIM", placeholder: "Nomor induk mahasiswa" },
      { key: "Mata Kuliah", label: "Mata Kuliah", placeholder: "Metodologi Penelitian" },
      { key: "Nama Tugas", label: "Nama Tugas", placeholder: "Revisi Proposal Skripsi" },
      { key: "Progres Saat Ini", label: "Progres Saat Ini", placeholder: "70% bagian bab 1 dan 2" },
      { key: "Tanggal Baru", label: "Usulan Tanggal Baru", placeholder: "Jumat, 20 Desember" },
      { key: "Jam Baru", label: "Jam Pengumpulan", placeholder: "17.00 WIB" },
    ],
    tip: "Sertakan persentase progres nyata agar dosen melihat keseriusanmu, bukan menunda pekerjaan.",
  },
  {
    id: "tpl-lecturer-bimbingan",
    targetRole: "LECTURER",
    scenario: "Ajukan bimbingan terfokus dan konsultasi beban ke DPA",
    channel: "WhatsApp",
    subject: "Permohonan Jadwal Konsultasi Akademik",
    bodyText: `Selamat pagi/siang Bapak/Ibu [Nama Dosen], saya [Nama Kamu] ([NIM]), mahasiswa bimbingan Bapak/Ibu.

Semester ini beban studi dan kegiatan di luar kelas saya sedang cukup padat, dan saya ingin berdiskusi singkat selama 15 menit mengenai strategi prioritas mata kuliah serta rencana bimbingan agar hasil studi saya tetap terjaga.

Apakah Bapak/Ibu memiliki waktu luang pada [Opsi Jadwal]? Saya sudah menyiapkan ringkasan beban mingguan untuk memudahkan diskusi kita. Terima kasih banyak, Bapak/Ibu.`,
    variables: [
      { key: "Nama Dosen", label: "Nama DPA / Dosen", placeholder: "Nama DPA kamu" },
      { key: "Nama Kamu", label: "Nama Kamu", placeholder: "Nama lengkap kamu" },
      { key: "NIM", label: "NIM", placeholder: "Nomor induk mahasiswa" },
      { key: "Opsi Jadwal", label: "Opsi Jadwal Konsultasi", placeholder: "Selasa pukul 10.00 atau Rabu pukul 13.30" },
    ],
    tip: "Bawa hasil ekspor ringkasan beban dari halaman Campus Support Hub saat menemui DPA.",
  },
  {
    id: "tpl-org-delegate",
    targetRole: "ORG_LEADER",
    scenario: "Delegasikan tugas acara ke rekan tim HIMA",
    channel: "WhatsApp",
    subject: "Koordinasi Pembagian Tugas [Nama Kegiatan]",
    bodyText: `Halo [Nama Ketua], izin koordinasi terkait persiapan [Nama Kegiatan].

Minggu ini saya sedang fokus penuh menyelesaikan [Prioritas Akademik] yang tenggatnya berdekatan. Agar persiapan acara kita tetap berjalan lancar tanpa kendala, saya sudah merapikan dokumen dan daftar langkah untuk tugas [Tugas yang Didelegasikan].

Bolehkah tugas tersebut sementara dipegang oleh [Nama Rekan] untuk minggu ini? Saya tetap siap dihubungi untuk sinkronisasi singkat selama 15 menit pada [Waktu Sinkronisasi]. Terima kasih atas pengertiannya.`,
    variables: [
      { key: "Nama Ketua", label: "Nama Ketua / Koordinator", placeholder: "Nama Ketua HIMA atau Kadiv" },
      { key: "Nama Kegiatan", label: "Nama Acara / Program", placeholder: "Seminar Nasional HIMA" },
      { key: "Prioritas Akademik", label: "Prioritas Akademikmu", placeholder: "revisi proposal metodologi penelitian" },
      { key: "Tugas yang Didelegasikan", label: "Tugas yang Dibagi", placeholder: "perizinan ruangan dan konfirmasi vendor" },
      { key: "Nama Rekan", label: "Rekan Penerima Tugas", placeholder: "Wakil divisi atau staf acara" },
      { key: "Waktu Sinkronisasi", label: "Jadwal Sinkronisasi Singkat", placeholder: "Kamis pukul 19.00" },
    ],
    tip: "Siapkan checklist serah terima sebelum mengirim pesan agar rekan tim langsung paham langkah berikutnya.",
  },
  {
    id: "tpl-org-stepdown",
    targetRole: "ORG_LEADER",
    scenario: "Ajukan jeda aktif atau pengunduran diri terhormat",
    channel: "WhatsApp",
    subject: "Permohonan Penyesuaian Peran di [Nama Organisasi]",
    bodyText: `Halo [Nama Ketua], saya ingin berbicara secara terbuka mengenai komitmen saya sebagai [Jabatan] di [Nama Organisasi].

Setelah mengevaluasi kapasitas jam kerja, beban kuliah semester ini, serta kebutuhan kerja paruh waktu saya, kondisi kesehatan dan waktu tidur saya mulai menurun. Saya sangat menghargai tim kita, sehingga saya tidak ingin mempertahankan jabatan apabila kontribusi saya tidak bisa maksimal.

Saya ingin mengajukan [Bentuk Penyesuaian] mulai [Tanggal Efektif]. Sebelum tanggal tersebut, saya berkomitmen menyelesaikan transisi dan dokumentasi tugas saya sampai tuntas. Terima kasih atas kesempatan berproses bersama.`,
    variables: [
      { key: "Nama Ketua", label: "Nama Ketua Organisasi", placeholder: "Nama Ketua HIMA" },
      { key: "Jabatan", label: "Jabatan Saat Ini", placeholder: "Kepala Divisi Acara" },
      { key: "Nama Organisasi", label: "Nama Organisasi", placeholder: "HIMA Jurusan" },
      { key: "Bentuk Penyesuaian", label: "Usulan Peran Baru", placeholder: "status non-aktif sementara hingga UAS selesai" },
      { key: "Tanggal Efektif", label: "Tanggal Efektif", placeholder: "Senin depan" },
    ],
    tip: "Menawarkan masa transisi yang rapi menjaga reputasi profesionalmu dan hubungan baik dengan pengurus.",
  },
  {
    id: "tpl-client-reschedule",
    targetRole: "CLIENT",
    scenario: "Negosiasi jadwal unggah konten UMKM tanpa kehilangan kontrak",
    channel: "WhatsApp",
    subject: "Penyesuaian Jadwal Unggah Konten [Nama Klien]",
    bodyText: `Halo Kak [Nama Klien], semoga usaha [Nama Usaha] lancar minggu ini.

Saya izin mengabarkan pembaruan jadwal produksi konten untuk periode [Periode Konten]. Saat ini [Jumlah Selesai] draf sudah siap tayang sesuai jadwal. Untuk [Sisa Konten], saya ingin mengajukan penyesuaian jadwal kirim menjadi [Tanggal Baru] agar kualitas visual dan copywriting tetap optimal.

Jadwal tayang minggu berikutnya tetap berjalan normal tanpa perubahan jumlah total konten di paket bulan ini. Apakah penyesuaian jadwal ini aman untuk pihak Kak [Nama Klien]? Terima kasih banyak atas kerja samanya.`,
    variables: [
      { key: "Nama Klien", label: "Nama Klien", placeholder: "Nama pemilik usaha" },
      { key: "Nama Usaha", label: "Nama Brand / UMKM", placeholder: "Nama toko atau UMKM" },
      { key: "Periode Konten", label: "Periode Konten", placeholder: "pekan ketiga Desember" },
      { key: "Jumlah Selesai", label: "Konten Sudah Siap", placeholder: "3 dari 5" },
      { key: "Sisa Konten", label: "Sisa Konten", placeholder: "2 konten reels berikutnya" },
      { key: "Tanggal Baru", label: "Tanggal Kirim Baru", placeholder: "Sabtu, 21 Desember pukul 15.00" },
    ],
    tip: "Tekankan bahwa total deliverable bulanan tidak berkurang, hanya pergeseran tanggal demi kualitas.",
  },
  {
    id: "tpl-client-scope",
    targetRole: "CLIENT",
    scenario: "Jeda sementara atau kurangi paket klien secara profesional",
    channel: "Email",
    subject: "Pembaruan Ketersediaan Paket Layanan Bulan [Bulan Depan]",
    bodyText: `Halo Kak [Nama Klien],

Terima kasih atas kepercayaan Kakak selama ini untuk membantu pengelolaan [Jenis Layanan] di [Nama Usaha].

Menjelang fase penyusunan tugas akhir dan ujian pada bulan [Bulan Depan], kapasitas waktu kerja saya akan berkurang. Agar kualitas layanan untuk [Nama Usaha] tetap terjaga, saya menawarkan dua opsi untuk bulan depan: menyesuaikan paket menjadi [Paket Lebih Ringan], atau menyelesaikan seluruh deliverable bulan ini dengan rapi hingga [Tanggal Selesai] lalu melanjutkan kembali setelah ujian.

Saya juga siap membantu menyiapkan panduan aset dan kalender konten apabila Kakak membutuhkan transisi. Kabari opsi yang paling nyaman untuk Kakak ya. Terima kasih banyak.`,
    variables: [
      { key: "Nama Klien", label: "Nama Klien", placeholder: "Nama pemilik usaha" },
      { key: "Jenis Layanan", label: "Jenis Layanan", placeholder: "konten media sosial" },
      { key: "Nama Usaha", label: "Nama Brand / UMKM", placeholder: "Nama toko atau UMKM" },
      { key: "Bulan Depan", label: "Bulan Target", placeholder: "Januari" },
      { key: "Paket Lebih Ringan", label: "Opsi Paket Ringan", placeholder: "8 konten per bulan (dari 16 konten)" },
      { key: "Tanggal Selesai", label: "Tanggal Akhir Periode Ini", placeholder: "31 Desember" },
    ],
    tip: "Memberi dua opsi yang jelas membuat klien merasa dihargai dan membuka peluang kerja sama lagi nanti.",
  },
];

export function getTemplatesByRole(role?: string | null): NegotiationTemplate[] {
  if (!role || role === "ALL") return NEGOTIATION_TEMPLATES;
  const normalized = role.toUpperCase() as TemplateRole;
  if (
    normalized === "LECTURER" ||
    normalized === "ORG_LEADER" ||
    normalized === "CLIENT"
  ) {
    return NEGOTIATION_TEMPLATES.filter((t) => t.targetRole === normalized);
  }
  return NEGOTIATION_TEMPLATES;
}
