"use client";

import { AlertShieldIcon, PlusIcon } from "./icons";

export function LoadingPanel({ label }: { label: string }) {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="surface-card p-6 md:p-8 space-y-5"
    >
      <div className="flex items-center gap-3">
        <span
          className="inline-block h-3 w-3 rounded-full"
          style={{ backgroundColor: "var(--accent-primary)" }}
          aria-hidden="true"
        />
        <p className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>
          {label}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div
          className="h-36 rounded-xl"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        />
        <div
          className="h-36 rounded-xl"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        />
      </div>
      <div
        className="h-24 rounded-xl"
        style={{ backgroundColor: "var(--bg-subtle)" }}
      />
    </section>
  );
}

export function ErrorPanel({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <section
      role="alert"
      className="surface-card p-6 md:p-8 border-l-4"
      style={{ borderLeftColor: "var(--status-critical)" }}
    >
      <div className="flex items-start gap-3">
        <span style={{ color: "var(--status-critical)" }} className="mt-0.5 shrink-0">
          <AlertShieldIcon size={22} />
        </span>
        <div className="space-y-3">
          <h2 className="text-lg font-bold">Data belum berhasil dimuat</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {message} Pastikan server aplikasi berjalan normal, lalu muat ulang data.
          </p>
          <button type="button" onClick={onRetry} className="btn-primary">
            Coba Muat Ulang
          </button>
        </div>
      </div>
    </section>
  );
}

export function EmptyWorkspaceBanner({
  title,
  description,
  primaryLabel,
  onPrimary,
  onLoadSimulation,
  busy,
}: {
  title: string;
  description: string;
  primaryLabel: string;
  onPrimary: () => void;
  onLoadSimulation: () => void;
  busy?: boolean;
}) {
  return (
    <section className="hero-sunrise-card p-6 md:p-8 reveal-panel">
      <div className="max-w-2xl space-y-4">
        <p
          className="text-xs font-bold tracking-wide"
          style={{ color: "var(--accent-teal)" }}
        >
          Ruang kerjamu masih bersih
        </p>
        <h2 className="text-xl md:text-2xl font-extrabold leading-snug">
          {title}
        </h2>
        <p className="text-sm md:text-base" style={{ color: "var(--text-muted)" }}>
          {description}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button type="button" onClick={onPrimary} className="btn-primary">
            <PlusIcon size={18} />
            <span>{primaryLabel}</span>
          </button>
          <button
            type="button"
            onClick={onLoadSimulation}
            disabled={busy}
            className="btn-secondary"
          >
            {busy ? "Menyiapkan simulasi..." : "Muat Simulasi Kasus Raka Pratama (PRD)"}
          </button>
        </div>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Tombol simulasi memakai contoh kasus semester 6 dari dokumen PRD (22 SKS, HIMA, 2 klien UMKM) agar kamu bisa mencoba semua fitur sebelum mengisi datamu sendiri.
        </p>
      </div>
    </section>
  );
}
