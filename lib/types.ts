export type CommitmentCategory = "ACADEMIC" | "ORGANIZATION" | "FREELANCE";

export type CapacityZone = "SAFE" | "WARNING" | "CRITICAL";

export type TaskAction =
  | "FOCUS_NOW"
  | "NEGOTIATE_DEADLINE"
  | "DELEGATE"
  | "DEFER_OR_DROP";

export type TemplateRole = "LECTURER" | "ORG_LEADER" | "CLIENT";

export interface UserProfile {
  name: string;
  university: string;
  semester: number;
  monthlyLivingCost: number;
  monthlyAllowance: number;
}

export interface Commitment {
  id: string;
  title: string;
  category: CommitmentCategory;
  weeklyHours: number;
  sks?: number;
  monthlyIncome: number;
  isActive: boolean;
}

export interface CrisisTask {
  id: string;
  title: string;
  deadline: string; // YYYY-MM-DD
  commitmentId?: string;
  academicImpact: number; // 1-5
  financialImpact: number; // 1-5
  canDelegate: boolean;
  priorityScore: number; // 0-100
  action: TaskAction;
  reason: string;
  suggestedRole: TemplateRole | null;
  status: "OPEN" | "DONE";
}

export interface DailyCheckin {
  id: string;
  date: string; // YYYY-MM-DD
  sleepHours: number;
  stressLevel: number; // 1-5
  notes: string;
}

export interface TemplateVariable {
  key: string;
  label: string;
  placeholder: string;
}

export interface NegotiationTemplate {
  id: string;
  targetRole: TemplateRole;
  scenario: string;
  channel: "WhatsApp" | "Email";
  subject: string;
  bodyText: string;
  variables: TemplateVariable[];
  tip: string;
}

export interface WorkspaceData {
  isSimulation: boolean;
  profile: UserProfile;
  commitments: Commitment[];
  tasks: CrisisTask[];
  checkins: DailyCheckin[];
}

export interface WeeklyBreakdown {
  total: number;
  academic: number;
  organization: number;
  freelance: number;
  activeCount: number;
}

export interface CapacityStatus {
  zone: CapacityZone;
  isEmpty: boolean;
  label: string;
  headline: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  hasSleepCrisisStreak: boolean;
  avgSleep7d: number | null;
  latestSleep: number | null;
  latestStress: number | null;
}

export interface DashboardSummary {
  isSimulation: boolean;
  profile: UserProfile;
  breakdown: WeeklyBreakdown;
  status: CapacityStatus;
  trend7d: DailyCheckin[];
  commitments: Commitment[];
  tasks: CrisisTask[];
  checkins: DailyCheckin[];
}
