import type {
  CapacityStatus,
  Commitment,
  DailyCheckin,
  TaskAction,
  TemplateRole,
  UserProfile,
  WeeklyBreakdown,
} from "./types";

export const CAPACITY_LIMITS = {
  SAFE_MAX_HOURS: 45,
  WARNING_MAX_HOURS: 55,
  SAFE_MIN_SLEEP: 6.5,
  CRITICAL_SLEEP: 5,
  CRITICAL_STREAK_DAYS: 3,
} as const;

export function sksToWeeklyHours(sks: number): number {
  const clamped = Math.max(0, Math.min(30, sks));
  return Math.round(clamped * 1.5);
}

export function calculateWeeklyBreakdown(
  commitments: Commitment[]
): WeeklyBreakdown {
  let academic = 0;
  let organization = 0;
  let freelance = 0;
  let activeCount = 0;

  for (const item of commitments) {
    if (!item.isActive) continue;
    activeCount += 1;
    if (item.category === "ACADEMIC") academic += item.weeklyHours;
    if (item.category === "ORGANIZATION") organization += item.weeklyHours;
    if (item.category === "FREELANCE") freelance += item.weeklyHours;
  }

  return {
    total: Number((academic + organization + freelance).toFixed(1)),
    academic: Number(academic.toFixed(1)),
    organization: Number(organization.toFixed(1)),
    freelance: Number(freelance.toFixed(1)),
    activeCount,
  };
}

export function getRecentCheckins(
  checkins: DailyCheckin[],
  limit = 7
): DailyCheckin[] {
  return [...checkins]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-limit);
}

export function detectCapacityZone(
  weeklyHours: number,
  checkins: DailyCheckin[]
): CapacityStatus {
  const sortedDesc = [...checkins].sort((a, b) => b.date.localeCompare(a.date));
  const recent7 = sortedDesc.slice(0, 7);

  const avgSleep7d =
    recent7.length > 0
      ? Number(
          (
            recent7.reduce((acc, item) => acc + item.sleepHours, 0) /
            recent7.length
          ).toFixed(1)
        )
      : null;

  const latestSleep = sortedDesc[0]?.sleepHours ?? null;
  const latestStress = sortedDesc[0]?.stressLevel ?? null;

  const hasSleepCrisisStreak =
    sortedDesc.length >= CAPACITY_LIMITS.CRITICAL_STREAK_DAYS &&
    sortedDesc
      .slice(0, CAPACITY_LIMITS.CRITICAL_STREAK_DAYS)
      .every((item) => item.sleepHours < CAPACITY_LIMITS.CRITICAL_SLEEP);

  if (weeklyHours === 0 && checkins.length === 0) {
    return {
      zone: "SAFE",
      isEmpty: true,
      label: "Belum Terukur",
      headline: "Mari petakan ritme minggumu",
      message:
        "Tambahkan beban SKS, organisasi, atau freelance agar kamu bisa melihat batas kapasitas secara jujur sebelum kelelahan datang.",
      ctaLabel: "Mulai Hitung Beban Semester Ini",
      ctaHref: "#komitmen-panel",
      hasSleepCrisisStreak: false,
      avgSleep7d: null,
      latestSleep: null,
      latestStress: null,
    };
  }

  if (
    weeklyHours > CAPACITY_LIMITS.WARNING_MAX_HOURS ||
    hasSleepCrisisStreak
  ) {
    const reasonText = hasSleepCrisisStreak
      ? "Tidurmu berada di bawah 5 jam selama 3 hari berturut-turut."
      : `Total beban mingguanmu mencapai ${weeklyHours} jam, melewati batas aman 55 jam.`;

    return {
      zone: "CRITICAL",
      isEmpty: false,
      label: "Zona Kritis",
      headline: "Bebanmu terlalu berat minggu ini, mari kita ringankan bersama",
      message: `${reasonText} Kamu tidak harus menyelesaikan semuanya sendirian. Pilih prioritas utama sekarang dan negosiasikan sisanya dengan tenang.`,
      ctaLabel: "Bantu Saya Pilih Prioritas",
      ctaHref: "/prioritas",
      hasSleepCrisisStreak,
      avgSleep7d,
      latestSleep,
      latestStress,
    };
  }

  if (
    weeklyHours >= CAPACITY_LIMITS.SAFE_MAX_HOURS ||
    (latestSleep !== null && latestSleep < CAPACITY_LIMITS.SAFE_MIN_SLEEP)
  ) {
    return {
      zone: "WARNING",
      isEmpty: false,
      label: "Zona Waspada",
      headline: "Tempo minggu ini padat, jaga ruang istirahatmu",
      message:
        "Energi masih cukup untuk bergerak maju, namun batas aman tinggal sedikit. Hindari komitmen baru dan pastikan tidur minimal 6,5 jam malam ini.",
      ctaLabel: "Cek Simulasi Kurangi Beban",
      ctaHref: "/simulasi",
      hasSleepCrisisStreak: false,
      avgSleep7d,
      latestSleep,
      latestStress,
    };
  }

  return {
    zone: "SAFE",
    isEmpty: false,
    label: "Zona Aman",
    headline: "Ritme belajarmu dan jam tidurmu sedang seimbang",
    message:
      "Kapasitasmu berada di zona sehat. Terus jaga tempo kerja yang fokus agar prestasi akademik dan energi harian tetap naik bersamaan.",
    ctaLabel: "Susun Prioritas Minggu Ini",
    ctaHref: "/prioritas",
    hasSleepCrisisStreak: false,
    avgSleep7d,
    latestSleep,
    latestStress,
  };
}

export interface TaskScoringInput {
  academicImpact: number;
  financialImpact: number;
  canDelegate: boolean;
  deadline: string;
}

export interface TaskScoringResult {
  priorityScore: number;
  action: TaskAction;
  reason: string;
  suggestedRole: TemplateRole | null;
}

export function scoreAndClassifyTask(
  input: TaskScoringInput,
  referenceDate: Date = new Date()
): TaskScoringResult {
  const academic = Math.max(1, Math.min(5, Math.round(input.academicImpact)));
  const financial = Math.max(1, Math.min(5, Math.round(input.financialImpact)));

  const parsedDeadline = new Date(`${input.deadline}T23:59:59`);
  const diffDays = Number.isNaN(parsedDeadline.getTime())
    ? 7
    : Math.ceil(
        (parsedDeadline.getTime() - referenceDate.getTime()) /
          (1000 * 60 * 60 * 24)
      );

  let urgency = 1;
  if (diffDays <= 1) urgency = 5;
  else if (diffDays <= 3) urgency = 4;
  else if (diffDays <= 7) urgency = 3;
  else if (diffDays <= 14) urgency = 2;

  const rawScore =
    ((academic * 0.45 + financial * 0.35 + urgency * 0.2) / 5) * 100;
  const delegateAdjustment = input.canDelegate ? -6 : 0;
  const priorityScore = Math.max(
    10,
    Math.min(100, Math.round(rawScore + delegateAdjustment))
  );

  if (academic >= 4 && (!input.canDelegate || urgency >= 4)) {
    return {
      priorityScore,
      action: "FOCUS_NOW",
      reason:
        "Dampak akademik dan kelulusan sangat tinggi sehingga perlu fokus utuh tanpa terpecah.",
      suggestedRole: "LECTURER",
    };
  }

  if (input.canDelegate && academic <= 3 && financial <= 3) {
    return {
      priorityScore,
      action: "DELEGATE",
      reason:
        "Tugas ini dapat dibagi ke tim atau pengurus lain agar energimu kembali untuk prioritas inti.",
      suggestedRole: "ORG_LEADER",
    };
  }

  if (financial >= 4 || (academic >= 3 && !input.canDelegate)) {
    return {
      priorityScore,
      action: "NEGOTIATE_DEADLINE",
      reason:
        financial >= 4
          ? "Berpengaruh besar pada biaya hidup, namun jadwalnya lebih aman dinegosiasikan daripada dikerjakan tergesa-gesa."
          : "Penting untuk dijalankan, tetapi masih memberi ruang untuk meminta penyesuaian waktu.",
      suggestedRole: financial >= 4 ? "CLIENT" : "LECTURER",
    };
  }

  if (input.canDelegate) {
    return {
      priorityScore,
      action: "DELEGATE",
      reason:
        "Fleksibilitas delegasi tinggi. Serahkan sebagian proses ke rekan tim dengan brief singkat.",
      suggestedRole: "ORG_LEADER",
    };
  }

  return {
    priorityScore,
    action: "DEFER_OR_DROP",
    reason:
      "Dampak akademik dan finansial tergolong rendah minggu ini. Aman ditunda sampai ritme pulih.",
    suggestedRole: "ORG_LEADER",
  };
}

export interface TradeoffResult {
  baselineHours: number;
  simulatedHours: number;
  reclaimedHoursPerWeek: number;
  baselineIncome: number;
  simulatedIncome: number;
  incomeDelta: number;
  baselineBalance: number;
  simulatedBalance: number;
  coversLivingCost: boolean;
  baselineSleep: number;
  simulatedSleep: number;
  sleepGainPerDay: number;
}

export function calculateTradeoff(
  profile: UserProfile,
  commitments: Commitment[],
  pausedIds: string[],
  avgSleep7d: number | null
): TradeoffResult {
  const pausedSet = new Set(pausedIds);
  const activeCommitments = commitments.filter((c) => c.isActive);

  let baselineHours = 0;
  let simulatedHours = 0;
  let baselineFreelanceIncome = 0;
  let simulatedFreelanceIncome = 0;

  for (const item of activeCommitments) {
    baselineHours += item.weeklyHours;
    baselineFreelanceIncome += item.monthlyIncome;
    if (!pausedSet.has(item.id)) {
      simulatedHours += item.weeklyHours;
      simulatedFreelanceIncome += item.monthlyIncome;
    }
  }

  const baselineIncome = profile.monthlyAllowance + baselineFreelanceIncome;
  const simulatedIncome = profile.monthlyAllowance + simulatedFreelanceIncome;
  const baselineBalance = baselineIncome - profile.monthlyLivingCost;
  const simulatedBalance = simulatedIncome - profile.monthlyLivingCost;

  const reclaimedHoursPerWeek = Number(
    (baselineHours - simulatedHours).toFixed(1)
  );
  const incomeDelta = simulatedIncome - baselineIncome;

  const baselineSleep =
    avgSleep7d ??
    (baselineHours > 55 ? 4.5 : baselineHours >= 45 ? 5.8 : 7.0);
  const rawGain = reclaimedHoursPerWeek / 7;
  const simulatedSleep = Number(
    Math.min(8.5, baselineSleep + rawGain).toFixed(1)
  );
  const sleepGainPerDay = Number((simulatedSleep - baselineSleep).toFixed(1));

  return {
    baselineHours: Number(baselineHours.toFixed(1)),
    simulatedHours: Number(simulatedHours.toFixed(1)),
    reclaimedHoursPerWeek,
    baselineIncome,
    simulatedIncome,
    incomeDelta,
    baselineBalance,
    simulatedBalance,
    coversLivingCost: simulatedBalance >= 0,
    baselineSleep: Number(baselineSleep.toFixed(1)),
    simulatedSleep,
    sleepGainPerDay,
  };
}

export function formatRupiah(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}
