import { connection } from "next/server";
import {
  calculateWeeklyBreakdown,
  detectCapacityZone,
  getRecentCheckins,
} from "@/lib/balance";
import { readWorkspace } from "@/lib/store";
import type { DashboardSummary } from "@/lib/types";

export async function GET() {
  await connection();
  const data = await readWorkspace();
  const breakdown = calculateWeeklyBreakdown(data.commitments);
  const status = detectCapacityZone(breakdown.total, data.checkins);
  const trend7d = getRecentCheckins(data.checkins, 7);

  const summary: DashboardSummary = {
    isSimulation: data.isSimulation,
    profile: data.profile,
    breakdown,
    status,
    trend7d,
    commitments: data.commitments,
    tasks: data.tasks,
    checkins: data.checkins,
  };

  return Response.json(summary);
}
