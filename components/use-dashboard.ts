"use client";

import { useCallback, useEffect, useState } from "react";
import type { DashboardSummary } from "@/lib/types";

export function useDashboard() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  const fetchSummary = useCallback(async () => {
    const res = await fetch("/api/dashboard/summary", { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Gagal memuat ringkasan (${res.status})`);
    }
    return (await res.json()) as DashboardSummary;
  }, []);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const json = await fetchSummary();
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server BalanceU."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchSummary]);

  useEffect(() => {
    let cancelled = false;
    fetchSummary()
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Tidak dapat terhubung ke server BalanceU."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchSummary]);

  const loadSimulation = useCallback(async () => {
    setMutating(true);
    setError(null);
    try {
      const res = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "load_simulation" }),
      });
      if (!res.ok) throw new Error("Gagal memuat simulasi kasus.");
      await refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data simulasi."
      );
    } finally {
      setMutating(false);
    }
  }, [refresh]);

  const resetEmpty = useCallback(async () => {
    setMutating(true);
    setError(null);
    try {
      const res = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_empty" }),
      });
      if (!res.ok) throw new Error("Gagal mengatur ulang workspace.");
      await refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengatur ulang data."
      );
    } finally {
      setMutating(false);
    }
  }, [refresh]);

  return {
    data,
    loading,
    error,
    mutating,
    refresh,
    loadSimulation,
    resetEmpty,
  };
}
