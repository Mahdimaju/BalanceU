"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatRupiah, sksToWeeklyHours } from "@/lib/balance";
import type { CommitmentCategory } from "@/lib/types";
import { AppShell } from "./app-shell";
import { CapacityGauge } from "./capacity-gauge";
import { AlertShieldIcon, PlusIcon, TrashIcon } from "./icons";
import { SleepStressChart } from "./sleep-stress-chart";
import {
  EmptyWorkspaceBanner,
  ErrorPanel,
  LoadingPanel,
} from "./state-panels";
import { useDashboard } from "./use-dashboard";

const STRESS_LEVELS = [
  { level: 1, label: "Tenang" },
  { level: 2, label: "Stabil" },
  { level: 3, label: "Padat" },
  { level: 4, label: "Tegang" },
  { level: 5, label: "Berat" },
] as const;

const CATEGORY_LABELS: Record<CommitmentCategory, string> = {
  ACADEMIC: "Akademik",
  ORGANIZATION: "Organisasi",
  FREELANCE: "Freelance",
};

export function RadarDashboard() {
  const {
    data,
    loading,
    error,
    mutating,
    refresh,
    loadSimulation,
    resetEmpty,
  } = useDashboard();

  // 10-second check-in form state
  const [sleepHours, setSleepHours] = useState(6.5);
  const [stressLevel, setStressLevel] = useState(3);
  const [checkinNotes, setCheckinNotes] = useState("");
  const [checkinSaving, setCheckinSaving] = useState(false);
  const [checkinFeedback, setCheckinFeedback] = useState<string | null>(null);
  const [checkinError, setCheckinError] = useState<string | null>(null);

  // Commitment form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [comTitle, setComTitle] = useState("");
  const [comCategory, setComCategory] =
    useState<CommitmentCategory>("ACADEMIC");
  const [comSks, setComSks] = useState("18");
  const [comHours, setComHours] = useState("27");
  const [comIncome, setComIncome] = useState("0");
  const [comSaving, setComSaving] = useState(false);
  const [comError, setComError] = useState<string | null>(null);

  const handleCheckinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCheckinSaving(true);
    setCheckinError(null);
    setCheckinFeedback(null);

    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sleepHours,
          stressLevel,
          notes: checkinNotes,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Gagal menyimpan check-in.");
      }
      setCheckinNotes("");
      setCheckinFeedback(
        "Check-in hari ini tersimpan. Zona kapasitas dan grafik 7 hari sudah diperbarui."
      );
      await refresh();
    } catch (err) {
      setCheckinError(
        err instanceof Error ? err.message : "Gagal menyimpan check-in."
      );
    } finally {
      setCheckinSaving(false);
    }
  };

  const handleCategoryChange = (next: CommitmentCategory) => {
    setComCategory(next);
    if (next === "ACADEMIC") {
      const parsedSks = Number(comSks) || 18;
      setComHours(String(sksToWeeklyHours(parsedSks)));
      setComIncome("0");
    } else if (next === "ORGANIZATION") {
      setComHours("10");
      setComIncome("0");
    } else {
      setComHours("8");
      setComIncome("750000");
    }
  };

  const handleAddCommitment = async (e: FormEvent) => {
    e.preventDefault();
    setComSaving(true);
    setComError(null);

    try {
      const res = await fetch("/api/commitments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: comTitle,
          category: comCategory,
          sks: comCategory === "ACADEMIC" ? Number(comSks) : undefined,
          weeklyHours: Number(comHours),
          monthlyIncome:
            comCategory === "FREELANCE" ? Number(comIncome) || 0 : 0,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Gagal menambah komitmen.");
      }
      setComTitle("");
      setShowAddForm(false);
      await refresh();
    } catch (err) {
      setComError(
        err instanceof Error ? err.message : "Gagal menambah komitmen."
      );
    } finally {
      setComSaving(false);
    }
  };

  const handleToggleCommitment = async (id: string, isActive: boolean) => {
    await fetch("/api/commitments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    await refresh();
  };

  const handleDeleteCommitment = async (id: string) => {
    await fetch(`/api/commitments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refresh();
  };

  return (
    <AppShell
      pageTitle="Radar Kapasitas"
      pageSubtitle="Pantau beban mingguan, jam tidur, dan jaga semangat belajar tanpa kelelahan."
      isSimulation={data?.isSimulation}
      onResetSimulation={resetEmpty}
      simulationBusy={mutating}
    >
      {loading && <LoadingPanel label="Memuat radar kapasitas dan tren tidur..." />}

      {!loading && error && <ErrorPanel message={error} onRetry={refresh} />}

      {!loading && !error && data && (
        <>
          {/* Conditional Critical Burnout Alert Banner (design.md 5.1) */}
          {data.status.zone === "CRITICAL" && (
            <section
              role="alert"
              className="rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal-panel"
              style={{
                backgroundColor: "var(--status-critical-soft)",
                borderColor: "var(--status-critical)",
                color: "var(--status-critical-soft-fg)",
              }}
            >
              <div className="flex items-start gap-3">
                <AlertShieldIcon size={24} className="shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-extrabold">
                    Peringatan Kapasitas Kritis aktif
                  </p>
                  <p className="text-xs sm:text-sm">
                    {data.status.hasSleepCrisisStreak
                      ? "Tidurmu kurang dari 5 jam selama 3 malam berturut-turut. Kurangi beban minggu ini sekarang agar fokus kuliah tetap aman."
                      : `Total komitmenmu ${data.breakdown.total} jam/minggu. Mari pilih tugas paling berdampak dan negosiasikan sisanya.`}
                  </p>
                </div>
              </div>
              <Link
                href="/prioritas"
                className="btn-primary shrink-0"
              >
                Aktifkan Mode Krisis
              </Link>
            </section>
          )}

          {/* Empty State Onboarding Banner */}
          {data.status.isEmpty && (
            <EmptyWorkspaceBanner
              title="Mulai petakan beban semester ini dalam 2 menit"
              description="Masukkan jumlah SKS, kegiatan organisasi, atau klien freelance agar kamu tahu kapan harus melaju kencang dan kapan harus istirahat."
              primaryLabel="Mulai Hitung Beban Semester Ini"
              onPrimary={() => {
                setShowAddForm(true);
                document
                  .getElementById("komitmen-panel")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              onLoadSimulation={loadSimulation}
              busy={mutating}
            />
          )}

          {/* Asymmetric Top Cockpit: Capacity Gauge (7 cols) + 10-Second Check-in (5 cols) */}
          <div className="grid gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 min-w-0 flex flex-col">
              <CapacityGauge breakdown={data.breakdown} status={data.status} />
            </div>

            <section
              aria-labelledby="checkin-heading"
              className="lg:col-span-5 min-w-0 surface-card p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-1">
                <h2 id="checkin-heading" className="text-lg font-extrabold">
                  Check-in Harian (10 Detik)
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
                  Catat jam tidur semalam dan tingkat stres hari ini agar radar cepat memberi peringatan dini.
                </p>
              </div>

              <form onSubmit={handleCheckinSubmit} className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="sleep-range" className="text-sm font-bold">
                      Jam tidur semalam
                    </label>
                    <span
                      className="text-base font-extrabold tabular-nums"
                      style={{ color: "var(--accent-teal)" }}
                    >
                      {sleepHours.toFixed(1)} jam
                    </span>
                  </div>

                  {/* Single-pointer button alternatives alongside slider (WCAG 2.5.7) */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSleepHours((prev) =>
                          Math.max(0, Number((prev - 0.5).toFixed(1)))
                        )
                      }
                      aria-label="Kurangi jam tidur setengah jam"
                      className="btn-secondary px-3 min-w-[44px]"
                    >
                      -0,5
                    </button>
                    <input
                      id="sleep-range"
                      type="range"
                      min="0"
                      max="12"
                      step="0.5"
                      value={sleepHours}
                      onChange={(e) => setSleepHours(Number(e.target.value))}
                      className="energy-range flex-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSleepHours((prev) =>
                          Math.min(12, Number((prev + 0.5).toFixed(1)))
                        )
                      }
                      aria-label="Tambah jam tidur setengah jam"
                      className="btn-secondary px-3 min-w-[44px]"
                    >
                      +0,5
                    </button>
                  </div>
                </div>

                <fieldset className="space-y-2">
                  <legend className="text-sm font-bold">
                    Tingkat stres hari ini (1 sampai 5)
                  </legend>
                  <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
                    {STRESS_LEVELS.map((item) => {
                      const active = stressLevel === item.level;
                      return (
                        <button
                          key={item.level}
                          type="button"
                          onClick={() => setStressLevel(item.level)}
                          aria-pressed={active}
                          className="min-w-0 min-h-[54px] rounded-xl px-0.5 py-2 border flex flex-col items-center justify-center gap-1 transition-colors overflow-hidden"
                          style={{
                            backgroundColor: active
                              ? "var(--accent-primary)"
                              : "var(--bg-subtle)",
                            color: active
                              ? "var(--accent-primary-fg)"
                              : "var(--text-primary)",
                            borderColor: active
                              ? "var(--accent-primary)"
                              : "var(--border-default)",
                          }}
                        >
                          <span className="text-sm font-extrabold tabular-nums">
                            {item.level}
                          </span>
                          <span className="text-[10px] sm:text-[11px] font-semibold leading-none truncate max-w-full px-0.5">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="space-y-1.5">
                  <label htmlFor="checkin-notes" className="text-sm font-bold">
                    Catatan singkat (opsional)
                  </label>
                  <input
                    id="checkin-notes"
                    type="text"
                    value={checkinNotes}
                    onChange={(e) => setCheckinNotes(e.target.value)}
                    placeholder="Contoh: lembur revisi proposal bab 2"
                    className="field-input"
                  />
                </div>

                {checkinError && (
                  <p
                    role="alert"
                    className="text-xs font-semibold"
                    style={{ color: "var(--status-critical)" }}
                  >
                    {checkinError}
                  </p>
                )}

                {checkinFeedback && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="text-xs font-semibold"
                    style={{ color: "var(--accent-teal)" }}
                  >
                    {checkinFeedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={checkinSaving}
                  className="btn-primary w-full"
                >
                  {checkinSaving ? "Menyimpan..." : "Simpan Check-in Hari Ini"}
                </button>
              </form>
            </section>
          </div>

          {/* Lower Band: 7-day Sleep vs Stress Chart + Weekly Commitment Ledger */}
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 min-w-0">
              <SleepStressChart trend={data.trend7d} />
            </div>

            <section
              id="komitmen-panel"
              aria-labelledby="komitmen-heading"
              className="lg:col-span-5 min-w-0 surface-card p-5 sm:p-6 space-y-4 scroll-mt-24"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 id="komitmen-heading" className="text-lg font-extrabold">
                    Komitmen Mingguan
                  </h2>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Total aktif: {data.breakdown.total} jam/minggu
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  aria-expanded={showAddForm}
                  className="btn-secondary text-xs px-3"
                >
                  <PlusIcon size={16} />
                  <span>{showAddForm ? "Tutup Form" : "Tambah Beban"}</span>
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleAddCommitment}
                  className="rounded-xl p-4 space-y-3 border"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    borderColor: "var(--border-default)",
                  }}
                >
                  <div className="space-y-1">
                    <label htmlFor="com-title" className="text-xs font-bold">
                      Nama komitmen
                    </label>
                    <input
                      id="com-title"
                      type="text"
                      required
                      value={comTitle}
                      onChange={(e) => setComTitle(e.target.value)}
                      placeholder="Contoh: Kuliah 20 SKS atau Klien Desain"
                      className="field-input"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="com-cat" className="text-xs font-bold">
                        Kategori
                      </label>
                      <select
                        id="com-cat"
                        value={comCategory}
                        onChange={(e) =>
                          handleCategoryChange(
                            e.target.value as CommitmentCategory
                          )
                        }
                        className="field-input"
                      >
                        <option value="ACADEMIC">Akademik</option>
                        <option value="ORGANIZATION">Organisasi</option>
                        <option value="FREELANCE">Freelance</option>
                      </select>
                    </div>

                    {comCategory === "ACADEMIC" ? (
                      <div className="space-y-1">
                        <label htmlFor="com-sks" className="text-xs font-bold">
                          Jumlah SKS
                        </label>
                        <input
                          id="com-sks"
                          type="number"
                          min="1"
                          max="30"
                          value={comSks}
                          onChange={(e) => {
                            setComSks(e.target.value);
                            const n = Number(e.target.value);
                            if (Number.isFinite(n) && n > 0) {
                              setComHours(String(sksToWeeklyHours(n)));
                            }
                          }}
                          className="field-input"
                        />
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label htmlFor="com-hours" className="text-xs font-bold">
                          Jam per minggu
                        </label>
                        <input
                          id="com-hours"
                          type="number"
                          min="1"
                          max="80"
                          step="0.5"
                          required
                          value={comHours}
                          onChange={(e) => setComHours(e.target.value)}
                          className="field-input"
                        />
                      </div>
                    )}
                  </div>

                  {comCategory === "ACADEMIC" && (
                    <div className="space-y-1">
                      <label htmlFor="com-hours-acad" className="text-xs font-bold">
                        Estimasi jam belajar + tatap muka / minggu (otomatis 1,5x SKS, bisa diubah)
                      </label>
                      <input
                        id="com-hours-acad"
                        type="number"
                        min="1"
                        max="80"
                        step="0.5"
                        required
                        value={comHours}
                        onChange={(e) => setComHours(e.target.value)}
                        className="field-input"
                      />
                    </div>
                  )}

                  {comCategory === "FREELANCE" && (
                    <div className="space-y-1">
                      <label htmlFor="com-income" className="text-xs font-bold">
                        Pemasukan per bulan (Rp)
                      </label>
                      <input
                        id="com-income"
                        type="number"
                        min="0"
                        step="50000"
                        value={comIncome}
                        onChange={(e) => setComIncome(e.target.value)}
                        className="field-input"
                      />
                    </div>
                  )}

                  {comError && (
                    <p
                      role="alert"
                      className="text-xs font-semibold"
                      style={{ color: "var(--status-critical)" }}
                    >
                      {comError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={comSaving}
                    className="btn-primary w-full"
                  >
                    {comSaving ? "Menambahkan..." : "Simpan Komitmen"}
                  </button>
                </form>
              )}

              {data.commitments.length === 0 ? (
                <p
                  className="text-sm rounded-xl p-4 border border-dashed"
                  style={{
                    color: "var(--text-muted)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  Belum ada komitmen terdaftar. Klik Tambah Beban di atas untuk mencatat SKS, organisasi, atau pekerjaan paruh waktu.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {data.commitments.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl p-3.5 border flex items-start justify-between gap-3"
                      style={{
                        backgroundColor: item.isActive
                          ? "var(--bg-surface)"
                          : "var(--bg-subtle)",
                        borderColor: "var(--border-default)",
                        opacity: item.isActive ? 1 : 0.72,
                      }}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor:
                                item.category === "ACADEMIC"
                                  ? "var(--accent-teal-soft)"
                                  : item.category === "ORGANIZATION"
                                    ? "var(--accent-amber-soft)"
                                    : "var(--accent-primary-soft)",
                              color:
                                item.category === "ACADEMIC"
                                  ? "var(--accent-teal-soft-fg)"
                                  : item.category === "ORGANIZATION"
                                    ? "var(--accent-amber-soft-fg)"
                                    : "var(--accent-primary-soft-fg)",
                            }}
                          >
                            {CATEGORY_LABELS[item.category]}
                          </span>
                          <span className="text-xs font-extrabold tabular-nums">
                            {item.weeklyHours} jam/minggu
                          </span>
                        </div>
                        <p className="text-sm font-bold leading-snug break-words">
                          {item.title}
                        </p>
                        {item.monthlyIncome > 0 && (
                          <p
                            className="text-xs font-semibold tabular-nums"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Pemasukan: {formatRupiah(item.monthlyIncome)}/bulan
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.isActive}
                          aria-label={`Aktifkan atau jeda ${item.title}`}
                          onClick={() =>
                            void handleToggleCommitment(item.id, !item.isActive)
                          }
                          className="min-h-[44px] px-2.5 rounded-lg text-xs font-bold border"
                          style={{
                            backgroundColor: item.isActive
                              ? "var(--accent-teal-soft)"
                              : "var(--bg-surface)",
                            color: item.isActive
                              ? "var(--accent-teal-soft-fg)"
                              : "var(--text-muted)",
                            borderColor: "var(--border-strong)",
                          }}
                        >
                          {item.isActive ? "Aktif" : "Jeda"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCommitment(item.id)}
                          aria-label={`Hapus ${item.title}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border"
                          style={{
                            borderColor: "var(--border-default)",
                            color: "var(--text-muted)",
                          }}
                        >
                          <TrashIcon size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </AppShell>
  );
}
