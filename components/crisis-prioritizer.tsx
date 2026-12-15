"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { scoreAndClassifyTask } from "@/lib/balance";
import type { CrisisTask, TaskAction } from "@/lib/types";
import { AppShell } from "./app-shell";
import {
  AlertShieldIcon,
  CheckCircleIcon,
  ClockWatchIcon,
  MessageIcon,
  PlusIcon,
  TrashIcon,
} from "./icons";
import {
  EmptyWorkspaceBanner,
  ErrorPanel,
  LoadingPanel,
} from "./state-panels";
import { useDashboard } from "./use-dashboard";

const ACTION_META: Record<
  TaskAction,
  {
    title: string;
    subtitle: string;
    badgeBg: string;
    badgeFg: string;
  }
> = {
  FOCUS_NOW: {
    title: "Kerjakan Sekarang (Fokus Utama)",
    subtitle:
      "Dampak akademik dan kelulusan tertinggi. Beri blok waktu bebas gangguan untuk tugas ini lebih dulu.",
    badgeBg: "var(--accent-primary-soft)",
    badgeFg: "var(--accent-primary-soft-fg)",
  },
  NEGOTIATE_DEADLINE: {
    title: "Negosiasi Tenggat",
    subtitle:
      "Berpengaruh pada pemasukan atau jadwal penting, namun lebih sehat digeser waktunya daripada dikerjakan terburu-buru.",
    badgeBg: "var(--accent-amber-soft)",
    badgeFg: "var(--accent-amber-soft-fg)",
  },
  DELEGATE: {
    title: "Delegasikan ke Tim",
    subtitle:
      "Bisa dibagi ke rekan organisasi atau panitia lain dengan arahan singkat agar energimu pulih.",
    badgeBg: "var(--accent-teal-soft)",
    badgeFg: "var(--accent-teal-soft-fg)",
  },
  DEFER_OR_DROP: {
    title: "Tunda atau Lepas Sementara",
    subtitle:
      "Dampak minggu ini rendah. Aman digeser setelah krisis tenggat berlalu.",
    badgeBg: "var(--bg-subtle)",
    badgeFg: "var(--text-muted)",
  },
};

function defaultDeadline(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().slice(0, 10);
}

export function CrisisPrioritizer() {
  const {
    data,
    loading,
    error,
    mutating,
    refresh,
    loadSimulation,
    resetEmpty,
  } = useDashboard();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [academicImpact, setAcademicImpact] = useState(4);
  const [financialImpact, setFinancialImpact] = useState(2);
  const [canDelegate, setCanDelegate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const openModal = () => {
    setDeadline((prev) => prev || defaultDeadline());
    setFormError(null);
    setModalOpen(true);
  };

  const titleInputRef = useRef<HTMLInputElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!modalOpen) return;
    titleInputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false);
        openBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const livePreview = useMemo(() => {
    if (!modalOpen) return null;
    return scoreAndClassifyTask({
      academicImpact,
      financialImpact,
      canDelegate,
      deadline,
    });
  }, [modalOpen, academicImpact, financialImpact, canDelegate, deadline]);

  const grouped = useMemo(() => {
    const tasks = data?.tasks ?? [];
    return {
      FOCUS_NOW: tasks.filter((t) => t.action === "FOCUS_NOW"),
      NEGOTIATE_DEADLINE: tasks.filter((t) => t.action === "NEGOTIATE_DEADLINE"),
      DELEGATE: tasks.filter((t) => t.action === "DELEGATE"),
      DEFER_OR_DROP: tasks.filter((t) => t.action === "DEFER_OR_DROP"),
    };
  }, [data?.tasks]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const res = await fetch("/api/tasks/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          deadline,
          academicImpact,
          financialImpact,
          canDelegate,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Gagal memproses prioritas tugas.");
      }

      setTitle("");
      setDeadline(defaultDeadline());
      setAcademicImpact(4);
      setFinancialImpact(2);
      setCanDelegate(false);
      setModalOpen(false);
      setStatusNotice(
        livePreview
          ? `Tugas ditambahkan ke kelompok "${ACTION_META[livePreview.action].title}".`
          : "Tugas berhasil ditambahkan dan dikelompokkan."
      );
      await refresh();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan tugas."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleDone = async (task: CrisisTask) => {
    const nextStatus = task.status === "DONE" ? "OPEN" : "DONE";
    await fetch("/api/tasks/prioritize", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, status: nextStatus }),
    });
    await refresh();
  };

  const deleteTask = async (id: string) => {
    await fetch(`/api/tasks/prioritize?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refresh();
  };

  const renderTaskItem = (task: CrisisTask, emphasize = false) => {
    const isDone = task.status === "DONE";
    return (
      <article
        key={task.id}
        className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
          emphasize ? "bg-[var(--bg-surface)]" : ""
        }`}
        style={{
          backgroundColor: emphasize ? "var(--bg-surface)" : "var(--bg-subtle)",
          borderColor: emphasize ? "var(--border-strong)" : "var(--border-default)",
          opacity: isDone ? 0.65 : 1,
        }}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-xs font-extrabold tabular-nums px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: ACTION_META[task.action].badgeBg,
                color: ACTION_META[task.action].badgeFg,
              }}
            >
              Skor Dampak {task.priorityScore}/100
            </span>
            <span
              className="text-xs font-semibold tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              Tenggat: {task.deadline}
            </span>
          </div>

          <h3
            className={`text-base font-extrabold leading-snug ${
              isDone ? "line-through" : ""
            }`}
          >
            {task.title}
          </h3>

          <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
            {task.reason}
          </p>

          <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
            <div>
              <dt className="inline" style={{ color: "var(--text-muted)" }}>
                Akademik:{" "}
              </dt>
              <dd className="inline tabular-nums">{task.academicImpact}/5</dd>
            </div>
            <div>
              <dt className="inline" style={{ color: "var(--text-muted)" }}>
                Finansial:{" "}
              </dt>
              <dd className="inline tabular-nums">{task.financialImpact}/5</dd>
            </div>
            <div>
              <dt className="inline" style={{ color: "var(--text-muted)" }}>
                Delegasi:{" "}
              </dt>
              <dd className="inline">{task.canDelegate ? "Bisa" : "Mandiri"}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => void toggleDone(task)}
            className="btn-secondary text-xs px-3 min-h-[44px]"
          >
            <CheckCircleIcon size={15} />
            <span>{isDone ? "Buka Kembali" : "Tandai Selesai"}</span>
          </button>

          {task.suggestedRole &&
            (task.action === "NEGOTIATE_DEADLINE" ||
              task.action === "DELEGATE" ||
              task.action === "DEFER_OR_DROP") && (
              <Link
                href={`/negosiasi?role=${task.suggestedRole}`}
                className="btn-primary text-xs px-3 min-h-[44px]"
              >
                <MessageIcon size={15} />
                <span>Buka Templat Negosiasi</span>
              </Link>
            )}

          <button
            type="button"
            onClick={() => void deleteTask(task.id)}
            aria-label={`Hapus tugas ${task.title}`}
            className="ml-auto inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-muted)",
            }}
          >
            <TrashIcon size={16} />
          </button>
        </div>
      </article>
    );
  };

  return (
    <AppShell
      pageTitle="Prioritas Krisis"
      pageSubtitle="Urai tenggat yang bertabrakan menjadi 4 langkah tegas berdasarkan dampak akademik, finansial, dan delegasi."
      isSimulation={data?.isSimulation}
      onResetSimulation={resetEmpty}
      simulationBusy={mutating}
    >
      {loading && <LoadingPanel label="Menghitung matriks prioritas tugas..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={refresh} />}

      {!loading && !error && data && (
        <>
          {/* Action header bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                {data.tasks.length} tugas sedang dipetakan
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Aturan skor: Akademik 45%, Finansial 35%, Kedekatan Tenggat 20%.
              </p>
            </div>
            <button
              ref={openBtnRef}
              type="button"
              onClick={openModal}
              className="btn-primary"
            >
              <PlusIcon size={18} />
              <span>Tambah Tugas Krisis</span>
            </button>
          </div>

          {statusNotice && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl px-4 py-3 text-sm font-semibold border"
              style={{
                backgroundColor: "var(--accent-teal-soft)",
                color: "var(--accent-teal-soft-fg)",
                borderColor: "var(--accent-teal)",
              }}
            >
              {statusNotice}
            </div>
          )}

          {data.tasks.length === 0 ? (
            <EmptyWorkspaceBanner
              title="Belum ada tugas bertabrakan yang dimasukkan"
              description="Saat proposal, acara organisasi, dan permintaan klien menumpuk di minggu yang sama, masukkan ke sini agar kamu langsung tahu mana yang harus dikerjakan dulu dan mana yang bisa dinegosiasikan."
              primaryLabel="Masukkan Tugas Krisis Pertama"
              onPrimary={openModal}
              onLoadSimulation={loadSimulation}
              busy={mutating}
            />
          ) : (
            <div className="space-y-6">
              {/* Focal Band 1: Kerjakan Sekarang (full-width dominant spotlight) */}
              <section
                aria-labelledby="bucket-focus"
                className="hero-sunrise-card p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 p-2 rounded-xl"
                      style={{
                        backgroundColor: "var(--accent-primary-soft)",
                        color: "var(--accent-primary-soft-fg)",
                      }}
                    >
                      <AlertShieldIcon size={20} />
                    </span>
                    <div>
                      <h2 id="bucket-focus" className="text-lg font-extrabold">
                        1. {ACTION_META.FOCUS_NOW.title}
                      </h2>
                      <p
                        className="text-xs sm:text-sm"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {ACTION_META.FOCUS_NOW.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-xs font-extrabold px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: ACTION_META.FOCUS_NOW.badgeBg,
                      color: ACTION_META.FOCUS_NOW.badgeFg,
                    }}
                  >
                    {grouped.FOCUS_NOW.length} tugas
                  </span>
                </div>

                {grouped.FOCUS_NOW.length === 0 ? (
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    Tidak ada tugas berstatus darurat fokus saat ini.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {grouped.FOCUS_NOW.map((task) => renderTaskItem(task, true))}
                  </div>
                )}
              </section>

              {/* Band 2: Actionable Relief (Negosiasi & Delegasi side by side on lg) */}
              <div className="grid gap-6 lg:grid-cols-2">
                <section
                  aria-labelledby="bucket-negotiate"
                  className="surface-card p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2
                        id="bucket-negotiate"
                        className="text-base sm:text-lg font-extrabold"
                      >
                        2. {ACTION_META.NEGOTIATE_DEADLINE.title}
                      </h2>
                      <p
                        className="text-xs sm:text-sm mt-0.5"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {ACTION_META.NEGOTIATE_DEADLINE.subtitle}
                      </p>
                    </div>
                    <span
                      className="text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0"
                      style={{
                        backgroundColor: ACTION_META.NEGOTIATE_DEADLINE.badgeBg,
                        color: ACTION_META.NEGOTIATE_DEADLINE.badgeFg,
                      }}
                    >
                      {grouped.NEGOTIATE_DEADLINE.length}
                    </span>
                  </div>

                  {grouped.NEGOTIATE_DEADLINE.length === 0 ? (
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                      Belum ada tugas yang perlu negosiasi jadwal.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {grouped.NEGOTIATE_DEADLINE.map((task) =>
                        renderTaskItem(task)
                      )}
                    </div>
                  )}
                </section>

                <section
                  aria-labelledby="bucket-delegate"
                  className="surface-card p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2
                        id="bucket-delegate"
                        className="text-base sm:text-lg font-extrabold"
                      >
                        3. {ACTION_META.DELEGATE.title}
                      </h2>
                      <p
                        className="text-xs sm:text-sm mt-0.5"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {ACTION_META.DELEGATE.subtitle}
                      </p>
                    </div>
                    <span
                      className="text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0"
                      style={{
                        backgroundColor: ACTION_META.DELEGATE.badgeBg,
                        color: ACTION_META.DELEGATE.badgeFg,
                      }}
                    >
                      {grouped.DELEGATE.length}
                    </span>
                  </div>

                  {grouped.DELEGATE.length === 0 ? (
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                      Belum ada tugas yang ditandai dapat didelegasikan.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {grouped.DELEGATE.map((task) => renderTaskItem(task))}
                    </div>
                  )}
                </section>
              </div>

              {/* Band 3: Quiet Deferral Rail */}
              <section
                aria-labelledby="bucket-defer"
                className="surface-card p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ClockWatchIcon size={18} style={{ color: "var(--text-muted)" }} />
                    <h2 id="bucket-defer" className="text-base font-extrabold">
                      4. {ACTION_META.DEFER_OR_DROP.title}
                    </h2>
                  </div>
                  <span
                    className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      color: "var(--text-muted)",
                    }}
                  >
                    {grouped.DEFER_OR_DROP.length} tugas
                  </span>
                </div>
                <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
                  {ACTION_META.DEFER_OR_DROP.subtitle}
                </p>

                {grouped.DEFER_OR_DROP.length === 0 ? (
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Tidak ada tugas berprioritas rendah yang perlu ditunda saat ini.
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {grouped.DEFER_OR_DROP.map((task) => renderTaskItem(task))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Accessible Modal Dialog (Escape to close, visible labels) */}
          {modalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
              style={{ backgroundColor: "rgba(18, 17, 22, 0.68)" }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setModalOpen(false);
                  openBtnRef.current?.focus();
                }
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="crisis-modal-title"
                className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 border space-y-4 reveal-panel"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 id="crisis-modal-title" className="text-lg font-extrabold">
                    Tambah Tugas Krisis
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      openBtnRef.current?.focus();
                    }}
                    className="btn-secondary min-h-[44px] px-3 text-xs"
                  >
                    Tutup (Esc)
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="task-title" className="text-sm font-bold">
                      Judul tugas atau tenggat
                    </label>
                    <input
                      ref={titleInputRef}
                      id="task-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Revisi Bab 1 Proposal Metpen"
                      className="field-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="task-deadline" className="text-sm font-bold">
                      Tenggat waktu
                    </label>
                    <input
                      id="task-deadline"
                      type="date"
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="field-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm font-bold">
                      <label htmlFor="impact-acad">
                        Dampak Akademik & Kelulusan
                      </label>
                      <span className="tabular-nums">{academicImpact} / 5</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAcademicImpact((v) => Math.max(1, v - 1))
                        }
                        aria-label="Kurangi dampak akademik"
                        className="btn-secondary px-3 min-w-[44px]"
                      >
                        -
                      </button>
                      <input
                        id="impact-acad"
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={academicImpact}
                        onChange={(e) =>
                          setAcademicImpact(Number(e.target.value))
                        }
                        className="energy-range flex-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setAcademicImpact((v) => Math.min(5, v + 1))
                        }
                        aria-label="Tambah dampak akademik"
                        className="btn-secondary px-3 min-w-[44px]"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm font-bold">
                      <label htmlFor="impact-fin">
                        Dampak Finansial (Biaya Hidup)
                      </label>
                      <span className="tabular-nums">{financialImpact} / 5</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setFinancialImpact((v) => Math.max(1, v - 1))
                        }
                        aria-label="Kurangi dampak finansial"
                        className="btn-secondary px-3 min-w-[44px]"
                      >
                        -
                      </button>
                      <input
                        id="impact-fin"
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={financialImpact}
                        onChange={(e) =>
                          setFinancialImpact(Number(e.target.value))
                        }
                        className="energy-range flex-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFinancialImpact((v) => Math.min(5, v + 1))
                        }
                        aria-label="Tambah dampak finansial"
                        className="btn-secondary px-3 min-w-[44px]"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-3 min-h-[44px] rounded-xl px-3.5 py-2 border" style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-subtle)" }}>
                    <input
                      type="checkbox"
                      checked={canDelegate}
                      onChange={(e) => setCanDelegate(e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span className="text-sm font-semibold">
                      Tugas ini bisa didelegasikan ke rekan atau tim
                    </span>
                  </label>

                  {/* Live classification preview */}
                  {livePreview && (
                    <div
                      className="rounded-xl p-3.5 border space-y-1 text-xs sm:text-sm"
                      style={{
                        backgroundColor: ACTION_META[livePreview.action].badgeBg,
                        color: ACTION_META[livePreview.action].badgeFg,
                        borderColor: "var(--border-default)",
                      }}
                    >
                      <p className="font-extrabold">
                        Rekomendasi otomatis: {ACTION_META[livePreview.action].title} (Skor {livePreview.priorityScore}/100)
                      </p>
                      <p>{livePreview.reason}</p>
                    </div>
                  )}

                  {formError && (
                    <p
                      role="alert"
                      className="text-xs font-bold"
                      style={{ color: "var(--status-critical)" }}
                    >
                      {formError}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModalOpen(false);
                        openBtnRef.current?.focus();
                      }}
                      className="btn-secondary"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn-primary"
                    >
                      {saving ? "Menghitung..." : "Simpan & Kelompokkan"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
