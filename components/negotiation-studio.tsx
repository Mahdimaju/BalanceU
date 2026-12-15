"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from "react";
import type { NegotiationTemplate, TemplateRole } from "@/lib/types";
import { AppShell } from "./app-shell";
import { CheckCircleIcon, CopyDocIcon, MessageIcon } from "./icons";
import { ErrorPanel, LoadingPanel } from "./state-panels";
import { useDashboard } from "./use-dashboard";

const ROLE_TABS: Array<{ id: TemplateRole; label: string; hint: string }> = [
  {
    id: "LECTURER",
    label: "Dosen",
    hint: "Perpanjangan revisi & bimbingan DPA",
  },
  {
    id: "ORG_LEADER",
    label: "Organisasi (HIMA)",
    hint: "Delegasi acara & penyesuaian peran",
  },
  {
    id: "CLIENT",
    label: "Klien Freelance",
    hint: "Reschedule konten & penyesuaian paket",
  },
];

function normalizeRole(param: string | null): TemplateRole {
  if (param === "ORG_LEADER" || param === "CLIENT" || param === "LECTURER") {
    return param;
  }
  return "LECTURER";
}

function interpolate(text: string, values: Record<string, string>): string {
  return text.replace(/\[([^\]]+)\]/g, (match, key: string) => {
    const filled = values[key]?.trim();
    return filled ? filled : match;
  });
}

export function NegotiationStudio() {
  const searchParams = useSearchParams();
  const queryRole = normalizeRole(searchParams.get("role"));

  const { data: dashData, mutating, resetEmpty } = useDashboard();

  const [roleOverride, setRoleOverride] = useState<TemplateRole | null>(null);
  const activeRole = roleOverride ?? queryRole;

  const [templates, setTemplates] = useState<NegotiationTemplate[]>([]);
  const [loadedRole, setLoadedRole] = useState<TemplateRole | null>(null);
  const [selectedId, setSelectedId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const loading = loadedRole !== activeRole && error === null;

  const selectRole = useCallback((role: TemplateRole) => {
    setError(null);
    setRoleOverride(role);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/templates?role=${activeRole}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Gagal memuat templat negosiasi (${res.status})`);
        }
        return (await res.json()) as { templates: NegotiationTemplate[] };
      })
      .then((json) => {
        if (!cancelled) {
          setTemplates(json.templates);
          setSelectedId(json.templates[0]?.id ?? "");
          setLoadedRole(activeRole);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat templat pesan."
          );
          setLoadedRole(activeRole);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeRole, reloadNonce]);

  const currentTemplate = useMemo(
    () => templates.find((t) => t.id === selectedId) ?? templates[0] ?? null,
    [templates, selectedId]
  );

  const renderedSubject = useMemo(
    () => (currentTemplate ? interpolate(currentTemplate.subject, values) : ""),
    [currentTemplate, values]
  );

  const renderedBody = useMemo(
    () => (currentTemplate ? interpolate(currentTemplate.bodyText, values) : ""),
    [currentTemplate, values]
  );

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = ROLE_TABS[(idx + 1) % ROLE_TABS.length];
      selectRole(next.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = ROLE_TABS[(idx - 1 + ROLE_TABS.length) % ROLE_TABS.length];
      selectRole(prev.id);
    }
  };

  const handleCopy = async () => {
    if (!currentTemplate) return;
    const textToCopy =
      currentTemplate.channel === "Email"
        ? `Subjek: ${renderedSubject}\n\n${renderedBody}`
        : renderedBody;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      const area = document.createElement("textarea");
      area.value = textToCopy;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(renderedBody)}`;
  const emailHref = `mailto:?subject=${encodeURIComponent(
    renderedSubject
  )}&body=${encodeURIComponent(renderedBody)}`;

  return (
    <AppShell
      pageTitle="Templat Negosiasi"
      pageSubtitle="Sampaikan batasan secara sopan, profesional, dan terukur ke dosen, pengurus HIMA, atau klien."
      isSimulation={dashData?.isSimulation}
      onResetSimulation={resetEmpty}
      simulationBusy={mutating}
    >
      {/* Accessible ARIA Tabs */}
      <div
        role="tablist"
        aria-label="Pilih pihak tujuan pesan negosiasi"
        className="grid gap-2.5 sm:grid-cols-3"
      >
        {ROLE_TABS.map((tab, idx) => {
          const selected = activeRole === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls="templates-tabpanel"
              tabIndex={selected ? 0 : -1}
              onClick={() => selectRole(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className="min-h-[56px] rounded-xl px-4 py-3 text-left border transition-colors"
              style={{
                backgroundColor: selected
                  ? "var(--accent-primary)"
                  : "var(--bg-surface)",
                color: selected
                  ? "var(--accent-primary-fg)"
                  : "var(--text-primary)",
                borderColor: selected
                  ? "var(--accent-primary)"
                  : "var(--border-default)",
              }}
            >
              <span className="block text-sm font-extrabold">{tab.label}</span>
              <span
                className="block text-xs mt-0.5"
                style={{
                  color: selected
                    ? "var(--accent-primary-fg)"
                    : "var(--text-muted)",
                  opacity: selected ? 0.92 : 1,
                }}
              >
                {tab.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="templates-tabpanel"
        role="tabpanel"
        aria-labelledby={`tab-${activeRole}`}
      >
        {loading && <LoadingPanel label="Memuat skenario pesan negosiasi..." />}
        {!loading && error && (
          <ErrorPanel
            message={error}
            onRetry={() => {
              setError(null);
              setLoadedRole(null);
              setReloadNonce((n) => n + 1);
            }}
          />
        )}

        {!loading && !error && currentTemplate && (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left column: Scenario list + variable fields */}
            <div className="lg:col-span-5 min-w-0 space-y-5">
              <section className="surface-card p-5 space-y-3">
                <h2 className="text-base font-extrabold">Pilih Skenario</h2>
                <div className="space-y-2">
                  {templates.map((tpl) => {
                    const active = tpl.id === currentTemplate.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedId(tpl.id)}
                        aria-pressed={active}
                        className="w-full min-h-[52px] text-left rounded-xl p-3.5 border transition-colors"
                        style={{
                          backgroundColor: active
                            ? "var(--bg-subtle)"
                            : "var(--bg-surface)",
                          borderColor: active
                            ? "var(--accent-primary)"
                            : "var(--border-default)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: "var(--accent-teal-soft)",
                              color: "var(--accent-teal-soft-fg)",
                            }}
                          >
                            Rekomendasi: {tpl.channel}
                          </span>
                        </div>
                        <p className="text-sm font-bold leading-snug">
                          {tpl.scenario}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="surface-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold">
                    Sesuaikan Variabel Pesan
                  </h2>
                  <button
                    type="button"
                    onClick={() => setValues({})}
                    className="btn-secondary min-h-[38px] px-3 text-xs"
                  >
                    Kosongkan Isian
                  </button>
                </div>

                <div className="space-y-3">
                  {currentTemplate.variables.map((v) => (
                    <div key={v.key} className="space-y-1">
                      <label
                        htmlFor={`var-${v.key}`}
                        className="text-xs font-bold block"
                      >
                        {v.label}
                      </label>
                      <input
                        id={`var-${v.key}`}
                        type="text"
                        value={values[v.key] ?? ""}
                        onChange={(e) =>
                          setValues((prev) => ({
                            ...prev,
                            [v.key]: e.target.value,
                          }))
                        }
                        placeholder={v.placeholder}
                        className="field-input"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right column: Live Interactive Preview Studio */}
            <section
              aria-labelledby="preview-heading"
              className="lg:col-span-7 min-w-0 hero-sunrise-card p-5 sm:p-6 space-y-4 lg:sticky lg:top-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 id="preview-heading" className="text-lg font-extrabold">
                    Pratinjau Pesan Siap Kirim
                  </h2>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Teks dalam kurung siku akan otomatis terganti saat kamu mengisi kolom di kiri.
                  </p>
                </div>
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: "var(--accent-primary-soft)",
                    color: "var(--accent-primary-soft-fg)",
                  }}
                >
                  {currentTemplate.channel}
                </span>
              </div>

              <div
                className="rounded-xl p-4 sm:p-5 border space-y-3"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-default)",
                }}
              >
                <div
                  className="pb-3 border-b text-xs sm:text-sm"
                  style={{ borderColor: "var(--border-default)" }}
                >
                  <span style={{ color: "var(--text-muted)" }}>Subjek: </span>
                  <strong className="font-bold">{renderedSubject}</strong>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed break-words">
                  {renderedBody}
                </pre>
              </div>

              <div
                className="rounded-xl p-3.5 text-xs sm:text-sm border"
                style={{
                  backgroundColor: "var(--accent-teal-soft)",
                  color: "var(--accent-teal-soft-fg)",
                  borderColor: "var(--accent-teal)",
                }}
              >
                <strong>Tips komunikasi: </strong>
                {currentTemplate.tip}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="btn-primary"
                >
                  {copied ? (
                    <CheckCircleIcon size={18} />
                  ) : (
                    <CopyDocIcon size={18} />
                  )}
                  <span>{copied ? "Teks Tersalin" : "Salin Teks"}</span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <MessageIcon size={18} />
                  <span>Buka di WhatsApp</span>
                </a>

                <a href={emailHref} className="btn-secondary">
                  Buka di Email
                </a>
              </div>

              <p
                role="status"
                aria-live="polite"
                className="sr-only"
              >
                {copied ? "Teks pesan negosiasi berhasil disalin ke clipboard." : ""}
              </p>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
