import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateTradeoff,
  calculateWeeklyBreakdown,
  detectCapacityZone,
  formatRupiah,
  scoreAndClassifyTask,
  sksToWeeklyHours,
} from "./balance.ts";
import type { Commitment, DailyCheckin, UserProfile } from "./types.ts";

test("calculateWeeklyBreakdown counts only active commitments", () => {
  const commitments: Commitment[] = [
    {
      id: "1",
      title: "Kuliah 20 SKS",
      category: "ACADEMIC",
      weeklyHours: 28,
      monthlyIncome: 0,
      isActive: true,
    },
    {
      id: "2",
      title: "HIMA",
      category: "ORGANIZATION",
      weeklyHours: 15,
      monthlyIncome: 0,
      isActive: true,
    },
    {
      id: "3",
      title: "Klien A",
      category: "FREELANCE",
      weeklyHours: 15,
      monthlyIncome: 1000000,
      isActive: true,
    },
    {
      id: "4",
      title: "Klien Paused",
      category: "FREELANCE",
      weeklyHours: 10,
      monthlyIncome: 500000,
      isActive: false,
    },
  ];

  const breakdown = calculateWeeklyBreakdown(commitments);
  assert.equal(breakdown.total, 58);
  assert.equal(breakdown.academic, 28);
  assert.equal(breakdown.organization, 15);
  assert.equal(breakdown.freelance, 15);
  assert.equal(breakdown.activeCount, 3);
});

test("detectCapacityZone flags CRITICAL on >55h OR 3 consecutive nights <5h sleep", () => {
  const emptyStatus = detectCapacityZone(0, []);
  assert.equal(emptyStatus.isEmpty, true);
  assert.equal(emptyStatus.zone, "SAFE");

  const overHours = detectCapacityZone(58, [
    { id: "c1", date: "2026-12-15", sleepHours: 7, stressLevel: 2, notes: "" },
  ]);
  assert.equal(overHours.zone, "CRITICAL");

  const sleepStreak: DailyCheckin[] = [
    { id: "c1", date: "2026-12-13", sleepHours: 4.5, stressLevel: 4, notes: "" },
    { id: "c2", date: "2026-12-14", sleepHours: 4.0, stressLevel: 5, notes: "" },
    { id: "c3", date: "2026-12-15", sleepHours: 4.8, stressLevel: 5, notes: "" },
  ];
  const streakStatus = detectCapacityZone(35, sleepStreak);
  assert.equal(streakStatus.zone, "CRITICAL");
  assert.equal(streakStatus.hasSleepCrisisStreak, true);

  const warningStatus = detectCapacityZone(48, [
    { id: "c4", date: "2026-12-15", sleepHours: 6.8, stressLevel: 3, notes: "" },
  ]);
  assert.equal(warningStatus.zone, "WARNING");

  const safeStatus = detectCapacityZone(38, [
    { id: "c5", date: "2026-12-15", sleepHours: 7.2, stressLevel: 2, notes: "" },
  ]);
  assert.equal(safeStatus.zone, "SAFE");
});

test("scoreAndClassifyTask assigns expected Crisis Prioritizer actions", () => {
  const ref = new Date("2026-12-15T10:00:00");

  const proposal = scoreAndClassifyTask(
    {
      academicImpact: 5,
      financialImpact: 1,
      canDelegate: false,
      deadline: "2026-12-17",
    },
    ref
  );
  assert.equal(proposal.action, "FOCUS_NOW");

  const clientTask = scoreAndClassifyTask(
    {
      academicImpact: 1,
      financialImpact: 5,
      canDelegate: false,
      deadline: "2026-12-18",
    },
    ref
  );
  assert.equal(clientTask.action, "NEGOTIATE_DEADLINE");
  assert.equal(clientTask.suggestedRole, "CLIENT");

  const orgTask = scoreAndClassifyTask(
    {
      academicImpact: 1,
      financialImpact: 1,
      canDelegate: true,
      deadline: "2026-12-19",
    },
    ref
  );
  assert.equal(orgTask.action, "DELEGATE");
  assert.equal(orgTask.suggestedRole, "ORG_LEADER");

  const lowTask = scoreAndClassifyTask(
    {
      academicImpact: 1,
      financialImpact: 1,
      canDelegate: false,
      deadline: "2026-12-28",
    },
    ref
  );
  assert.equal(lowTask.action, "DEFER_OR_DROP");
});

test("calculateTradeoff computes financial delta and sleep recovery", () => {
  const profile: UserProfile = {
    name: "Raka",
    university: "Kampus",
    semester: 6,
    monthlyLivingCost: 2200000,
    monthlyAllowance: 1200000,
  };
  const commitments: Commitment[] = [
    {
      id: "a",
      title: "Kuliah",
      category: "ACADEMIC",
      weeklyHours: 28,
      monthlyIncome: 0,
      isActive: true,
    },
    {
      id: "b",
      title: "UMKM A",
      category: "FREELANCE",
      weeklyHours: 7,
      monthlyIncome: 950000,
      isActive: true,
    },
    {
      id: "c",
      title: "UMKM B",
      category: "FREELANCE",
      weeklyHours: 8,
      monthlyIncome: 750000,
      isActive: true,
    },
  ];

  const sim = calculateTradeoff(profile, commitments, ["c"], 4.5);
  assert.equal(sim.reclaimedHoursPerWeek, 8);
  assert.equal(sim.incomeDelta, -750000);
  assert.equal(sim.simulatedBalance, -50000);
  assert.equal(sim.coversLivingCost, false);
  assert.equal(sim.simulatedSleep, 5.6);
  assert.equal(sksToWeeklyHours(20), 30);
  assert.equal(formatRupiah(-750000), "-Rp 750.000");
});
