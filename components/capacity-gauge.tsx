"use client";

import Link from "next/link";
import type { CapacityStatus, WeeklyBreakdown } from "@/lib/types";
import { AlertShieldIcon, CheckCircleIcon, ClockWatchIcon } from "./icons";

interface CapacityGaugeProps {
  breakdown: WeeklyBreakdown;
  status: CapacityStatus;
}

export function CapacityGauge({ breakdown, status }: CapacityGaugeProps) {
  const maxGauge = 70;
  const clampedHours = Math.min(maxGauge, Math.max(0, breakdown.total));
  const radius = 92;
  const arcLength = Math.PI * radius;
  const offset = arcLength * (1 - clampedHours / maxGauge);

  const zoneVisual =
    status.zone === "CRITICAL"
      ? {
          stroke: "var(--status-critical)",
          badgeBg: "var(--status-critical-soft)",
          badgeFg: "var(--status-critical-soft-fg)",
          Icon: AlertShieldIcon,
        }
      : status.zone === "WARNING"
        ? {
            stroke: "var(--accent-amber)",
            badgeBg: "var(--accent-amber-soft)",
            badgeFg: "var(--accent-amber-soft-fg)",
            Icon: ClockWatchIcon,
          }
        : {
            stroke: "var(--accent-teal)",
            badgeBg: "var(--accent-teal-soft)",
            badgeFg: "var(--accent-teal-soft-fg)",
            Icon: CheckCircleIcon,
          };

  const ZoneIcon = zoneVisual.Icon;
  const totalForBar = Math.max(breakdown.total, 1);

  return (
    <section className="hero-sunrise-card p-5 sm:p-7 flex flex-col justify-between gap-6 reveal-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold"
          style={{
            backgroundColor: zoneVisual.badgeBg,
            color: zoneVisual.badgeFg,
          }}
        >
          <ZoneIcon size={15} />
          <span>{status.label}</span>
        </span>
        {status.avgSleep7d !== null && (
          <p className="text-xs sm:text-sm font-semibold" style={{ color: "var(--text-muted)" }}>
            Rata-rata tidur 7 hari:{" "}
            <strong style={{ color: "var(--text-primary)" }}>
              {status.avgSleep7d} jam/malam
            </strong>
          </p>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-[236px_1fr] items-center">
        <div className="flex flex-col items-center">
          <p
            className="text-[11px] font-bold mb-1"
            style={{ color: "var(--text-muted)" }}
          >
            Batas aman 45 jam/minggu
          </p>
          <svg
            viewBox="0 0 240 144"
            width="240"
            height="144"
            role="img"
            aria-label={`Kapasitas mingguan ${breakdown.total} dari 45 jam batas aman, status ${status.label}`}
            className="w-full max-w-[236px] h-auto"
          >
            {/* Background semi-circle track */}
            <path
              d="M 28 118 A 92 92 0 0 1 212 118"
              fill="none"
              stroke="var(--border-default)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Active load arc */}
            <path
              d="M 28 118 A 92 92 0 0 1 212 118"
              fill="none"
              stroke={zoneVisual.stroke}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={offset}
              className="gauge-arc"
            />
            {/* Center metric cleanly inside the arc */}
            <text
              x="120"
              y="108"
              textAnchor="middle"
              fontSize="40"
              fontWeight="800"
              fill="var(--text-primary)"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {breakdown.total}
            </text>
            {/* Outer scale ticks placed cleanly below arc endpoints */}
            <text
              x="28"
              y="140"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--text-muted)"
            >
              0j
            </text>
            <text
              x="212"
              y="140"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--text-muted)"
            >
              70j+
            </text>
          </svg>

          <p
            className="metric-display sr-only"
          >
            {breakdown.total}
          </p>
          <p className="text-xs font-semibold text-center mt-1" style={{ color: "var(--text-muted)" }}>
            jam terpakai dari 45 jam batas aman
          </p>
        </div>

        <div className="space-y-3 min-w-0">
          <h2 className="text-lg sm:text-xl font-extrabold leading-snug">
            {status.headline}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {status.message}
          </p>
          <div className="pt-1">
            {status.ctaHref.startsWith("#") ? (
              <a href={status.ctaHref} className="btn-primary">
                {status.ctaLabel}
              </a>
            ) : (
              <Link href={status.ctaHref} className="btn-primary">
                {status.ctaLabel}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Category breakdown strip */}
      <div
        className="pt-4 border-t space-y-3"
        style={{ borderColor: "var(--border-default)" }}
      >
        <div
          className="h-3 w-full rounded-full overflow-hidden flex gap-0.5"
          style={{ backgroundColor: "var(--bg-subtle)" }}
          aria-hidden="true"
        >
          {breakdown.academic > 0 && (
            <div
              style={{
                width: `${(breakdown.academic / totalForBar) * 100}%`,
                backgroundColor: "var(--accent-teal)",
              }}
            />
          )}
          {breakdown.organization > 0 && (
            <div
              style={{
                width: `${(breakdown.organization / totalForBar) * 100}%`,
                backgroundColor: "var(--accent-amber)",
              }}
            />
          )}
          {breakdown.freelance > 0 && (
            <div
              style={{
                width: `${(breakdown.freelance / totalForBar) * 100}%`,
                backgroundColor: "var(--accent-primary)",
              }}
            />
          )}
        </div>

        <dl className="grid grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: "var(--accent-teal)" }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt style={{ color: "var(--text-muted)" }} className="truncate">
                Akademik
              </dt>
              <dd className="font-extrabold tabular-nums">
                {breakdown.academic} jam
              </dd>
            </div>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: "var(--accent-amber)" }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt style={{ color: "var(--text-muted)" }} className="truncate">
                Organisasi
              </dt>
              <dd className="font-extrabold tabular-nums">
                {breakdown.organization} jam
              </dd>
            </div>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: "var(--accent-primary)" }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt style={{ color: "var(--text-muted)" }} className="truncate">
                Freelance
              </dt>
              <dd className="font-extrabold tabular-nums">
                {breakdown.freelance} jam
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </section>
  );
}
