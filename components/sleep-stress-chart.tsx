"use client";

import { useState } from "react";
import type { DailyCheckin } from "@/lib/types";

interface SleepStressChartProps {
  trend: DailyCheckin[];
}

function formatShortDate(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}`;
}

export function SleepStressChart({ trend }: SleepStressChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(
    Math.max(0, trend.length - 1)
  );

  if (trend.length === 0) {
    return (
      <section className="surface-card p-6 space-y-3">
        <h2 className="text-lg font-bold">
          Apakah jam tidurmu turun saat stres naik?
        </h2>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Belum ada catatan harian. Isi check-in 10 detik di samping untuk mulai melihat pola tidur dan tingkat stres selama 7 hari terakhir.
        </p>
      </section>
    );
  }

  const safeIdx = Math.min(selectedIndex, trend.length - 1);
  const selected = trend[safeIdx];

  const width = 560;
  const height = 220;
  const padLeft = 42;
  const padRight = 40;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xPos = (index: number) =>
    trend.length === 1
      ? padLeft + plotW / 2
      : padLeft + (index / (trend.length - 1)) * plotW;

  const ySleep = (hours: number) => {
    const clamped = Math.max(0, Math.min(10, hours));
    return padTop + plotH - (clamped / 10) * plotH;
  };

  const yStress = (stress: number) => {
    const clamped = Math.max(1, Math.min(5, stress));
    return padTop + plotH - ((clamped - 1) / 4) * plotH;
  };

  const sleepPath = trend
    .map((item, idx) => `${idx === 0 ? "M" : "L"} ${xPos(idx)} ${ySleep(item.sleepHours)}`)
    .join(" ");

  const stressPath = trend
    .map((item, idx) => `${idx === 0 ? "M" : "L"} ${xPos(idx)} ${yStress(item.stressLevel)}`)
    .join(" ");

  const safeSleepY = ySleep(6.5);

  return (
    <section className="surface-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">
            Apakah jam tidurmu turun saat stres naik?
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
            Tren {trend.length} hari terakhir: garis utuh untuk jam tidur, garis putus untuk skala stres (1 sampai 5).
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full inline-block"
              style={{ backgroundColor: "var(--accent-teal)" }}
              aria-hidden="true"
            />
            Jam Tidur
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rotate-45 inline-block"
              style={{ backgroundColor: "var(--accent-primary)" }}
              aria-hidden="true"
            />
            Stres (1-5)
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label="Grafik tren jam tidur dan tingkat stres selama 7 hari terakhir"
          className="w-full min-w-[320px] h-auto"
        >
          {/* Horizontal guides */}
          {[0, 5, 10].map((val) => (
            <g key={val}>
              <line
                x1={padLeft}
                y1={ySleep(val)}
                x2={width - padRight}
                y2={ySleep(val)}
                stroke="var(--border-default)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={ySleep(val) + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--text-muted)"
              >
                {val}j
              </text>
            </g>
          ))}

          {/* Right axis labels for stress */}
          {[1, 3, 5].map((lvl) => (
            <text
              key={lvl}
              x={width - padRight + 8}
              y={yStress(lvl) + 4}
              textAnchor="start"
              fontSize="11"
              fill="var(--text-muted)"
            >
              S{lvl}
            </text>
          ))}

          {/* Target sleep reference line (6.5h) */}
          <line
            x1={padLeft}
            y1={safeSleepY}
            x2={width - padRight}
            y2={safeSleepY}
            stroke="var(--accent-teal)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <text
            x={padLeft + 4}
            y={safeSleepY - 5}
            fontSize="10"
            fontWeight="700"
            fill="var(--accent-teal)"
          >
            Target 6,5 jam
          </text>

          {/* Sleep line (solid) */}
          {trend.length > 1 && (
            <path
              d={sleepPath}
              fill="none"
              stroke="var(--accent-teal)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Stress line (dashed) */}
          {trend.length > 1 && (
            <path
              d={stressPath}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data markers */}
          {trend.map((item, idx) => {
            const cx = xPos(idx);
            const cySleep = ySleep(item.sleepHours);
            const cyStress = yStress(item.stressLevel);
            const isSelected = idx === safeIdx;
            return (
              <g key={item.id}>
                {isSelected && (
                  <line
                    x1={cx}
                    y1={padTop}
                    x2={cx}
                    y2={height - padBottom}
                    stroke="var(--border-strong)"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cySleep}
                  r={isSelected ? 6 : 4.5}
                  fill="var(--accent-teal)"
                  stroke="var(--bg-surface)"
                  strokeWidth="2"
                />
                <rect
                  x={cx - (isSelected ? 5.5 : 4)}
                  y={cyStress - (isSelected ? 5.5 : 4)}
                  width={isSelected ? 11 : 8}
                  height={isSelected ? 11 : 8}
                  transform={`rotate(45 ${cx} ${cyStress})`}
                  fill="var(--accent-primary)"
                  stroke="var(--bg-surface)"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isSelected ? "800" : "500"}
                  fill={isSelected ? "var(--text-primary)" : "var(--text-muted)"}
                >
                  {formatShortDate(item.date)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Keyboard & tap accessible day inspector (no hover-only tooltip) */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih tanggal untuk melihat detail tidur dan stres">
          {trend.map((item, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={active}
                className="min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors"
                style={{
                  backgroundColor: active ? "var(--accent-primary)" : "var(--bg-subtle)",
                  color: active ? "var(--accent-primary-fg)" : "var(--text-primary)",
                  borderColor: active ? "var(--accent-primary)" : "var(--border-default)",
                }}
              >
                {formatShortDate(item.date)}
              </button>
            );
          })}
        </div>

        <div
          className="rounded-xl p-3.5 text-sm flex flex-wrap items-center justify-between gap-2 border"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--border-default)",
          }}
        >
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-bold">{selected.date}</span>
            <span style={{ color: "var(--accent-teal)" }} className="font-bold tabular-nums">
              Tidur: {selected.sleepHours} jam
            </span>
            <span style={{ color: "var(--accent-primary)" }} className="font-bold tabular-nums">
              Stres: {selected.stressLevel}/5
            </span>
          </div>
          {selected.notes && (
            <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted)" }}>
              Catatan: {selected.notes}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
