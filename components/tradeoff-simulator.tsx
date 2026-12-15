"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  calculateTradeoff,
  detectCapacityZone,
  formatRupiah,
} from "@/lib/balance";
import { AppShell } from "./app-shell";
import { CheckCircleIcon, ClockWatchIcon, MessageIcon } from "./icons";
import {
  EmptyWorkspaceBanner,
  ErrorPanel,
  LoadingPanel,
} from "./state-panels";
import { useDashboard } from "./use-dashboard";

export function TradeoffSimulator() {
  const router = useRouter();
  const {
    data,
    loading,
    error,
    mutating,
    refresh,
    loadSimulation,
    resetEmpty,
  } = useDashboard();

  const [livingCostDraft, setLivingCostDraft] = useState<string | null>(null);
  const [allowanceDraft, setAllowanceDraft] = useState<string | null>(null);
  const [pausedIds, setPausedIds] = useState<string[]>([]);
  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetSavedMsg, setBudgetSavedMsg] = useState<string | null>(null);
  const [applyingPause, setApplyingPause] = useState(false);
  const [applyMsg, setApplyMsg] = useState<string | null>(null);

  const livingCost =
    livingCostDraft ?? String(data?.profile.monthlyLivingCost ?? 1500000);
  const allowance =
    allowanceDraft ?? String(data?.profile.monthlyAllowance ?? 1000000);

  const draftProfile = useMemo(
    () => ({
      name: data?.profile.name ?? "",
      university: data?.profile.university ?? "",
      semester: data?.profile.semester ?? 1,
      monthlyLivingCost: Math.max(0, Number(livingCost) || 0),
      monthlyAllowance: Math.max(0, Number(allowance) || 0),
    }),
    [data?.profile, livingCost, allowance]
  );

  const toggleableCommitments = useMemo(
    () =>
      (data?.commitments ?? []).filter(
        (c) =>
          c.isActive &&
          (c.category === "FREELANCE" || c.category === "ORGANIZATION")
      ),
    [data?.commitments]
  );

  const tradeoff = useMemo(() => {
    if (!data) return null;
    return calculateTradeoff(
      draftProfile,
      data.commitments,
      pausedIds,
      data.status.avgSleep7d
    );
  }, [data, draftProfile, pausedIds]);

  const simulatedZone = useMemo(() => {
    if (!data || !tradeoff) return null;
    return detectCapacityZone(tradeoff.simulatedHours, data.checkins);
  }, [data, tradeoff]);

  const togglePaused = (id: string) => {
    setApplyMsg(null);
    setPausedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const saveBudget = async (e: FormEvent) => {
    e.preventDefault();
    setSavingBudget(true);
    setBudgetSavedMsg(null);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthlyLivingCost: Math.max(0, Number(livingCost) || 0),
          monthlyAllowance: Math.max(0, Number(allowance) || 0),
        }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan data anggaran.");
      setLivingCostDraft(null);
      setAllowanceDraft(null);
      setBudgetSavedMsg("Biaya hidup dan pemasukan dasar tersimpan.");
      await refresh();
    } finally {
      setSavingBudget(false);
    }
  };

  const applyPausedToWorkspace = async () => {
    if (pausedIds.length === 0) return;
    setApplyingPause(true);
    setApplyMsg(null);
    try {
      for (const id of pausedIds) {
        await fetch("/api/commitments", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, isActive: false }),
        });
      }
      setPausedIds([]);
      setApplyMsg(
        "Komitmen yang dipilih berhasil dijeda di daftar komitmen aktif. Radar kapasitas sudah diperbarui."
      );
      await refresh();
    } finally {
      setApplyingPause(false);
    }
  };

  return (
    <AppShell
      pageTitle="Simulasi Tradeoff"
      pageSubtitle="Hitung dengan jujur dampak finansial dan jam tidur yang kembali sebelum melepas klien atau peran organisasi."
      isSimulation={data?.isSimulation}
      onResetSimulation={resetEmpty}
      simulationBusy={mutating}
    >
      {loading && <LoadingPanel label="Menyiapkan kalkulator finansial dan waktu tidur..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={refresh} />}

      {!loading && !error && data && tradeoff && (
        <>
          {data.commitments.length === 0 && (
            <EmptyWorkspaceBanner
              title="Tambahkan komitmen agar simulasi tradeoff akurat"
              description="Simulasi ini menghitung selisih biaya kos/makan bulanan terhadap pemasukan freelance serta jam tidur yang bisa kamu ambil kembali."
              primaryLabel="Catat Komitmen di Beranda"
              onPrimary={() => {
                router.push("/#komitmen-panel");
              }}
              onLoadSimulation={loadSimulation}
              busy={mutating}
            />
          )}

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left Panel: Monthly Budget & Income Inputs (5 cols) */}
            <section
              aria-labelledby="budget-heading"
              className="lg:col-span-5 min-w-0 surface-card p-5 sm:p-6 space-y-5"
            >
              <div>
                <h2 id="budget-heading" className="text-lg font-extrabold">
                  Biaya Hidup & Pemasukan Dasar
                </h2>
                <p className="text-xs sm:text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Ubah angka di bawah untuk langsung melihat titik aman finansialmu bulan ini.
                </p>
              </div>

              <form onSubmit={saveBudget} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="living-cost" className="text-sm font-bold">
                    Biaya hidup wajib per bulan (Kos + Makan + Transport, Rp)
                  </label>
                  <input
                    id="living-cost"
                    type="number"
                    min="0"
                    step="50000"
                    value={livingCost}
                    onChange={(e) => setLivingCostDraft(e.target.value)}
                    className="field-input tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="allowance" className="text-sm font-bold">
                    Kiriman orang tua / beasiswa per bulan (Rp)
                  </label>
                  <input
                    id="allowance"
                    type="number"
                    min="0"
                    step="50000"
                    value={allowance}
                    onChange={(e) => setAllowanceDraft(e.target.value)}
                    className="field-input tabular-nums"
                  />
                </div>

                <dl
                  className="rounded-xl p-4 border space-y-2 text-sm"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    borderColor: "var(--border-default)",
                  }}
                >
                  <div className="flex justify-between gap-2">
                    <dt style={{ color: "var(--text-muted)" }}>
                      Total pemasukan saat ini
                    </dt>
                    <dd className="font-extrabold tabular-nums">
                      {formatRupiah(tradeoff.baselineIncome)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt style={{ color: "var(--text-muted)" }}>
                      Biaya hidup wajib
                    </dt>
                    <dd className="font-extrabold tabular-nums">
                      {formatRupiah(draftProfile.monthlyLivingCost)}
                    </dd>
                  </div>
                  <div
                    className="flex justify-between gap-2 pt-2 border-t"
                    style={{ borderColor: "var(--border-default)" }}
                  >
                    <dt className="font-bold">Selisih bulanan saat ini</dt>
                    <dd
                      className="font-extrabold tabular-nums"
                      style={{
                        color:
                          tradeoff.baselineBalance >= 0
                            ? "var(--accent-teal)"
                            : "var(--status-critical)",
                      }}
                    >
                      {tradeoff.baselineBalance >= 0 ? "+" : ""}
                      {formatRupiah(tradeoff.baselineBalance)}
                    </dd>
                  </div>
                </dl>

                {budgetSavedMsg && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="text-xs font-semibold"
                    style={{ color: "var(--accent-teal)" }}
                  >
                    {budgetSavedMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingBudget}
                  className="btn-secondary w-full"
                >
                  {savingBudget ? "Menyimpan..." : "Simpan Target Anggaran"}
                </button>
              </form>
            </section>

            {/* Right Panel: Live Interactive Tradeoff Simulation (7 cols) */}
            <div className="lg:col-span-7 min-w-0 space-y-6">
              {/* Two Big Focal Simulation Results */}
              <section
                aria-labelledby="sim-result-heading"
                className="hero-sunrise-card p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="sim-result-heading" className="text-lg font-extrabold">
                    Hasil Simulasi Langsung
                  </h2>
                  {simulatedZone && (
                    <span
                      className="text-xs font-extrabold px-3 py-1 rounded-full"
                      style={{
                        backgroundColor:
                          simulatedZone.zone === "SAFE"
                            ? "var(--accent-teal-soft)"
                            : simulatedZone.zone === "WARNING"
                              ? "var(--accent-amber-soft)"
                              : "var(--status-critical-soft)",
                        color:
                          simulatedZone.zone === "SAFE"
                            ? "var(--accent-teal-soft-fg)"
                            : simulatedZone.zone === "WARNING"
                              ? "var(--accent-amber-soft-fg)"
                              : "var(--status-critical-soft-fg)",
                      }}
                    >
                      Proyeksi Beban: {tradeoff.simulatedHours} jam ({simulatedZone.label})
                    </span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div
                    className="rounded-xl p-4 border space-y-2"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-default)",
                    }}
                  >
                    <p className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                      Dampak Finansial
                    </p>
                    <p className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums whitespace-nowrap">
                      {tradeoff.incomeDelta === 0
                        ? "Rp 0"
                        : formatRupiah(tradeoff.incomeDelta)}
                    </p>
                    <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                      per bulan dari pemasukan saat ini
                    </p>
                    <div
                      className="pt-2 border-t text-xs font-bold"
                      style={{
                        borderColor: "var(--border-default)",
                        color: tradeoff.coversLivingCost
                          ? "var(--accent-teal)"
                          : "var(--status-critical)",
                      }}
                    >
                      {tradeoff.coversLivingCost
                        ? `Masih menutup biaya hidup (sisa ${formatRupiah(tradeoff.simulatedBalance)}/bulan)`
                        : `Defisit ${formatRupiah(Math.abs(tradeoff.simulatedBalance))}/bulan dari biaya hidup`}
                    </div>
                  </div>

                  <div
                    className="rounded-xl p-4 border space-y-2"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-default)",
                    }}
                  >
                    <p className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                      Waktu & Tidur Kembali
                    </p>
                    <p
                      className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums whitespace-nowrap"
                      style={{ color: "var(--accent-teal)" }}
                    >
                      +{tradeoff.reclaimedHoursPerWeek} jam
                    </p>
                    <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                      ruang napas kembali tiap minggu
                    </p>
                    <div
                      className="pt-2 border-t text-xs font-bold flex items-center gap-1.5"
                      style={{ borderColor: "var(--border-default)" }}
                    >
                      <ClockWatchIcon size={15} style={{ color: "var(--accent-teal)" }} />
                      <span>
                        Estimasi tidur: {tradeoff.baselineSleep} jam ke{" "}
                        {tradeoff.simulatedSleep} jam/malam
                      </span>
                    </div>
                  </div>
                </div>

                {!tradeoff.coversLivingCost && (
                  <div
                    className="rounded-xl p-3.5 text-xs sm:text-sm border flex flex-wrap items-center justify-between gap-3"
                    style={{
                      backgroundColor: "var(--accent-amber-soft)",
                      color: "var(--accent-amber-soft-fg)",
                      borderColor: "var(--accent-amber)",
                    }}
                  >
                    <p className="font-semibold">
                      Jika mengalami defisit sementara, kamu bisa cek skema cicilan atau keringanan UKT di Campus Support Hub.
                    </p>
                    <Link href="/kampus" className="btn-secondary min-h-[38px] text-xs px-3">
                      Lihat Bantuan UKT
                    </Link>
                  </div>
                )}

                {pausedIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => void applyPausedToWorkspace()}
                      disabled={applyingPause}
                      className="btn-primary"
                    >
                      <CheckCircleIcon size={18} />
                      <span>
                        {applyingPause
                          ? "Menerapkan..."
                          : `Jeda ${pausedIds.length} Komitmen Terpilih`}
                      </span>
                    </button>
                    <Link href="/negosiasi?role=CLIENT" className="btn-secondary">
                      <MessageIcon size={18} />
                      <span>Siapkan Pesan Negosiasi</span>
                    </Link>
                  </div>
                )}

                {applyMsg && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="text-xs sm:text-sm font-bold"
                    style={{ color: "var(--accent-teal)" }}
                  >
                    {applyMsg}
                  </p>
                )}
              </section>

              {/* Interactive Commitment Toggle List */}
              <section className="surface-card p-5 sm:p-6 space-y-4">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold">
                    Matikan Sementara untuk Mencoba Skenario
                  </h2>
                  <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
                    Geser status komitmen freelance atau organisasi di bawah ini. Data aslimu belum berubah sampai kamu menekan tombol Jeda di atas.
                  </p>
                </div>

                {toggleableCommitments.length === 0 ? (
                  <p
                    className="text-sm rounded-xl p-4 border border-dashed"
                    style={{
                      color: "var(--text-muted)",
                      borderColor: "var(--border-strong)",
                    }}
                  >
                    Belum ada komitmen freelance atau organisasi aktif untuk disimulasikan. Tambahkan dulu di halaman Beranda Radar.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {toggleableCommitments.map((item) => {
                      const isSimulatedOff = pausedIds.includes(item.id);
                      return (
                        <li
                          key={item.id}
                          className="rounded-xl p-4 border flex flex-wrap items-center justify-between gap-3 transition-colors"
                          style={{
                            backgroundColor: isSimulatedOff
                              ? "var(--bg-subtle)"
                              : "var(--bg-surface)",
                            borderColor: isSimulatedOff
                              ? "var(--accent-primary)"
                              : "var(--border-default)",
                          }}
                        >
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-extrabold break-words">
                              {item.title}
                            </p>
                            <p
                              className="text-xs font-semibold tabular-nums"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {item.weeklyHours} jam/minggu{" "}
                              {item.monthlyIncome > 0
                                ? `| ${formatRupiah(item.monthlyIncome)}/bulan`
                                : "| Tanpa pemasukan finansial"}
                            </p>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={!isSimulatedOff}
                            aria-label={`Simulasikan aktif atau lepas untuk ${item.title}`}
                            onClick={() => togglePaused(item.id)}
                            className="min-h-[44px] px-4 rounded-xl text-xs font-extrabold border transition-colors"
                            style={{
                              backgroundColor: isSimulatedOff
                                ? "var(--accent-primary)"
                                : "var(--accent-teal-soft)",
                              color: isSimulatedOff
                                ? "var(--accent-primary-fg)"
                                : "var(--accent-teal-soft-fg)",
                              borderColor: isSimulatedOff
                                ? "var(--accent-primary)"
                                : "var(--accent-teal)",
                            }}
                          >
                            {isSimulatedOff
                              ? "Disimulasikan Dilepas"
                              : "Tetap Berjalan"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
