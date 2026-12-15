"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { formatRupiah } from "@/lib/balance";
import { AppShell } from "./app-shell";
import {
  CampusIcon,
  CheckCircleIcon,
  MessageIcon,
  PrintReportIcon,
} from "./icons";
import { ErrorPanel, LoadingPanel } from "./state-panels";
import { useDashboard } from "./use-dashboard";

const UKT_DOCUMENTS = [
  {
    id: "doc-permohonan",
    label: "Surat permohonan keringanan atau cicilan UKT yang ditandatangani mahasiswa dan orang tua",
  },
  {
    id: "doc-omzet",
    label: "Surat keterangan penurunan penghasilan atau omzet usaha orang tua dari kelurahan/RT-RW",
  },
  {
    id: "doc-penghasilan",
    label: "Slip gaji terakhir atau surat pernyataan penghasilan orang tua bermaterai",
  },
  {
    id: "doc-identitas",
    label: "Salinan Kartu Keluarga (KK), KTP orang tua, dan Kartu Tanda Mahasiswa (KTM)",
  },
  {
    id: "doc-transkrip",
    label: "Kartu Hasil Studi (KHS) atau transkrip nilai sementara terbaru",
  },
] as const;

const COUNSELING_PREP = [
  "Ceritakan pola tidur 7 hari terakhir dan gejala lelah yang paling terasa.",
  "Sebutkan tiga sumber tekanan terbesar minggu ini (akademik, finansial, organisasi).",
  "Tanyakan strategi jangka pendek untuk bertahan melewati tenggat dua minggu ke depan.",
] as const;

const UKT_STORAGE_KEY = "balanceu-ukt-checklist-v1";
const UKT_EVENT = "balanceu-ukt-checklist-change";
const EMPTY_DOCS: string[] = [];
let cachedRawDocs: string | null = null;
let cachedParsedDocs: string[] = EMPTY_DOCS;

function subscribeUktDocs(callback: () => void) {
  window.addEventListener(UKT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(UKT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getUktDocsSnapshot(): string[] {
  try {
    const raw = localStorage.getItem(UKT_STORAGE_KEY);
    if (raw === cachedRawDocs) return cachedParsedDocs;
    cachedRawDocs = raw;
    if (!raw) {
      cachedParsedDocs = EMPTY_DOCS;
      return cachedParsedDocs;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedParsedDocs = Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : EMPTY_DOCS;
    return cachedParsedDocs;
  } catch {
    return EMPTY_DOCS;
  }
}

function getUktDocsServerSnapshot(): string[] {
  return EMPTY_DOCS;
}

export function CampusHub() {
  const { data, loading, error, mutating, refresh, resetEmpty } = useDashboard();

  const checkedDocs = useSyncExternalStore(
    subscribeUktDocs,
    getUktDocsSnapshot,
    getUktDocsServerSnapshot
  );

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [universityDraft, setUniversityDraft] = useState<string | null>(null);
  const [semesterDraft, setSemesterDraft] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const name = nameDraft ?? data?.profile.name ?? "";
  const university = universityDraft ?? data?.profile.university ?? "";
  const semester = semesterDraft ?? String(data?.profile.semester ?? 6);

  const toggleDoc = (id: string) => {
    const next = checkedDocs.includes(id)
      ? checkedDocs.filter((item) => item !== id)
      : [...checkedDocs, id];
    try {
      localStorage.setItem(UKT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(UKT_EVENT));
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          university,
          semester: Number(semester) || 1,
        }),
      });
      if (!res.ok) throw new Error("Gagal memperbarui identitas laporan.");
      setNameDraft(null);
      setUniversityDraft(null);
      setSemesterDraft(null);
      setProfileNotice("Identitas mahasiswa diperbarui pada lembar laporan DPA.");
      await refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <AppShell
      pageTitle="Dukungan Kampus"
      pageSubtitle="Akses konseling psikologi, persiapan berkas keringanan UKT, dan ekspor ringkasan beban untuk konsultasi DPA."
      isSimulation={data?.isSimulation}
      onResetSimulation={resetEmpty}
      simulationBusy={mutating}
    >
      {loading && <LoadingPanel label="Memuat pusat dukungan kampus dan laporan DPA..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={refresh} />}

      {!loading && !error && data && (
        <div className="space-y-8">
          {/* Top Band: Counseling Spotlight (7 cols) + UKT Document Checklist (5 cols) */}
          <div className="no-print grid gap-6 lg:grid-cols-12 items-start">
            <section
              aria-labelledby="counseling-heading"
              className="lg:col-span-6 min-w-0 hero-sunrise-card p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <CampusIcon size={22} style={{ color: "var(--accent-primary)" }} />
                  <h2 id="counseling-heading" className="text-lg font-extrabold">
                    Konseling Psikologi Kampus
                  </h2>
                </div>
                <span
                  className="text-xs font-extrabold px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: "var(--accent-teal-soft)",
                    color: "var(--accent-teal-soft-fg)",
                  }}
                >
                  Gratis & Rahasia
                </span>
              </div>

              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Meminta bantuan bukan tanda lemah. Unit konseling kampus ada untuk membantumu menata stres akademik, insomnia, dan tekanan finansial secara aman.
              </p>

              {/* Honest R-23 placeholders for institution-specific details */}
              <dl
                className="rounded-xl p-4 border space-y-2 text-xs sm:text-sm"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-default)",
                }}
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <dt style={{ color: "var(--text-muted)" }}>Unit Layanan</dt>
                  <dd className="font-bold">[Unit Konseling Psikologi Kampusmu]</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt style={{ color: "var(--text-muted)" }}>Jam Layanan</dt>
                  <dd className="font-bold">[Isi sesuai jadwal konseling kampus]</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt style={{ color: "var(--text-muted)" }}>Kontak / Booking</dt>
                  <dd className="font-bold">[Portal / WhatsApp Resmi Konseling]</dd>
                </div>
              </dl>

              <div className="space-y-2">
                <h3 className="text-sm font-extrabold">
                  Yang bisa kamu sampaikan di sesi pertama
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
                  {COUNSELING_PREP.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircleIcon
                        size={16}
                        className="shrink-0 mt-0.5"
                        style={{ color: "var(--accent-teal)" }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section
              aria-labelledby="ukt-heading"
              className="lg:col-span-6 min-w-0 surface-card p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="ukt-heading" className="text-lg font-extrabold">
                  Checklist Keringanan / Cicilan UKT
                </h2>
                <span
                  className="text-xs font-extrabold tabular-nums px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: "var(--accent-amber-soft)",
                    color: "var(--accent-amber-soft-fg)",
                  }}
                >
                  {checkedDocs.length} / {UKT_DOCUMENTS.length} siap
                </span>
              </div>

              <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
                Centang berkas yang sudah kamu kumpulkan agar pengajuan penyesuaian atau cicilan UKT ke bagian kemahasiswaan lebih lancar.
              </p>

              <ul className="space-y-2.5">
                {UKT_DOCUMENTS.map((doc) => {
                  const checked = checkedDocs.includes(doc.id);
                  return (
                    <li key={doc.id}>
                      <label
                        className="flex items-start gap-3 min-h-[44px] rounded-xl p-3 border transition-colors"
                        style={{
                          backgroundColor: checked
                            ? "var(--accent-teal-soft)"
                            : "var(--bg-subtle)",
                          borderColor: checked
                            ? "var(--accent-teal)"
                            : "var(--border-default)",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleDoc(doc.id)}
                          className="w-5 h-5 mt-0.5 shrink-0"
                        />
                        <span
                          className={`text-xs sm:text-sm font-medium ${
                            checked ? "line-through" : ""
                          }`}
                          style={{
                            color: checked
                              ? "var(--accent-teal-soft-fg)"
                              : "var(--text-primary)",
                          }}
                        >
                          {doc.label}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <p
                className="text-xs rounded-xl p-3 border"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-default)",
                  color: "var(--text-muted)",
                }}
              >
                Portal pengajuan: <strong style={{ color: "var(--text-primary)" }}>[Tautan Portal Akademik / Kemahasiswaan Kampusmu]</strong> (isi sesuai alamat resmi kampus saat diintegrasikan).
              </p>
            </section>
          </div>

          {/* Bottom Band: DPA Consultation & Printable Workload Summary Sheet */}
          <section
            aria-labelledby="dpa-heading"
            className="surface-card print-sheet p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 id="dpa-heading" className="text-lg sm:text-xl font-extrabold">
                  Ringkasan Beban Mingguan untuk Konsultasi DPA
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
                  Cetak atau simpan sebagai PDF agar Dosen Pembimbing Akademik langsung memahami gambaran objektif beban studi, kerja, dan tidurmu.
                </p>
              </div>
              <div className="no-print flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrintReport}
                  className="btn-primary"
                >
                  <PrintReportIcon size={18} />
                  <span>Ekspor Ringkasan Beban (Cetak / PDF)</span>
                </button>
                <Link href="/negosiasi?role=LECTURER" className="btn-secondary">
                  <MessageIcon size={18} />
                  <span>Pesan Janji Temu DPA</span>
                </Link>
              </div>
            </div>

            {/* Identity fields (hidden when printing; rendered neatly below) */}
            <form
              onSubmit={handleSaveProfile}
              className="no-print rounded-xl p-4 border grid gap-3 sm:grid-cols-4 items-end"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-default)",
              }}
            >
              <div className="space-y-1">
                <label htmlFor="prof-name" className="text-xs font-bold">
                  Nama Mahasiswa
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder="Nama lengkap kamu"
                  className="field-input"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="prof-univ" className="text-xs font-bold">
                  Kampus / Program Studi
                </label>
                <input
                  id="prof-univ"
                  type="text"
                  value={university}
                  onChange={(e) => setUniversityDraft(e.target.value)}
                  placeholder="Contoh: Teknik Informatika"
                  className="field-input"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="prof-sem" className="text-xs font-bold">
                  Semester
                </label>
                <input
                  id="prof-sem"
                  type="number"
                  min="1"
                  max="14"
                  value={semester}
                  onChange={(e) => setSemesterDraft(e.target.value)}
                  className="field-input"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-secondary w-full"
              >
                {savingProfile ? "Menyimpan..." : "Perbarui Identitas"}
              </button>
              {profileNotice && (
                <p
                  role="status"
                  aria-live="polite"
                  className="sm:col-span-4 text-xs font-bold"
                  style={{ color: "var(--accent-teal)" }}
                >
                  {profileNotice}
                </p>
              )}
            </form>

            {/* Printable Report Body */}
            <div className="space-y-5">
              <dl className="grid gap-4 sm:grid-cols-4">
                <div
                  className="rounded-xl p-4 border"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  <dt className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                    Mahasiswa
                  </dt>
                  <dd className="text-sm font-extrabold mt-1">
                    {data.profile.name || "[Nama Mahasiswa]"}
                  </dd>
                  <dd className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {data.profile.university || "[Program Studi]"} (Sem. {data.profile.semester})
                  </dd>
                </div>

                <div
                  className="rounded-xl p-4 border"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  <dt className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                    Total Beban Mingguan
                  </dt>
                  <dd className="text-xl font-extrabold tabular-nums mt-1">
                    {data.breakdown.total} jam
                  </dd>
                  <dd className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    Status: {data.status.label}
                  </dd>
                </div>

                <div
                  className="rounded-xl p-4 border"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  <dt className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                    Rata-rata Tidur 7 Hari
                  </dt>
                  <dd className="text-xl font-extrabold tabular-nums mt-1">
                    {data.status.avgSleep7d !== null
                      ? `${data.status.avgSleep7d} jam`
                      : "Belum tercatat"}
                  </dd>
                  <dd className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    Target sehat minimal 6,5 jam
                  </dd>
                </div>

                <div
                  className="rounded-xl p-4 border"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  <dt className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                    Kebutuhan Hidup / Bulan
                  </dt>
                  <dd className="text-xl font-extrabold tabular-nums mt-1">
                    {formatRupiah(data.profile.monthlyLivingCost)}
                  </dd>
                  <dd className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    Kiriman dasar: {formatRupiah(data.profile.monthlyAllowance)}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <h3 className="text-sm font-extrabold">
                  Rincian Komitmen Aktif ({data.breakdown.activeCount} item)
                </h3>
                {data.commitments.filter((c) => c.isActive).length === 0 ? (
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    Belum ada komitmen aktif yang tercatat. Isi komitmen di Beranda Radar sebelum mencetak laporan ini.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr
                          className="border-b"
                          style={{ borderColor: "var(--border-strong)" }}
                        >
                          <th className="py-2 pr-4 font-bold">Komitmen</th>
                          <th className="py-2 pr-4 font-bold">Kategori</th>
                          <th className="py-2 pr-4 font-bold text-right">
                            Jam/Minggu
                          </th>
                          <th className="py-2 font-bold text-right">
                            Pemasukan/Bulan
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.commitments
                          .filter((c) => c.isActive)
                          .map((c) => (
                            <tr
                              key={c.id}
                              className="border-b"
                              style={{ borderColor: "var(--border-default)" }}
                            >
                              <td className="py-2.5 pr-4 font-semibold">
                                {c.title}
                              </td>
                              <td
                                className="py-2.5 pr-4"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {c.category === "ACADEMIC"
                                  ? "Akademik"
                                  : c.category === "ORGANIZATION"
                                    ? "Organisasi"
                                    : "Freelance"}
                              </td>
                              <td className="py-2.5 pr-4 text-right font-bold tabular-nums">
                                {c.weeklyHours} jam
                              </td>
                              <td className="py-2.5 text-right tabular-nums">
                                {c.monthlyIncome > 0
                                  ? formatRupiah(c.monthlyIncome)
                                  : "0"}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
