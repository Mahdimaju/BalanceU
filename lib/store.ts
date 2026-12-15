import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { scoreAndClassifyTask } from "./balance";
import type { WorkspaceData } from "./types";

// shortcut: file JSON lokal untuk persistensi cepat tanpa setup DB; ganti ke Prisma + PostgreSQL (Supabase/Neon) saat multi-user.
const PRIMARY_STORE_PATH = path.join(
  process.cwd(),
  "data",
  "balanceu-store.json"
);
const FALLBACK_STORE_PATH = path.join(os.tmpdir(), "balanceu-store.json");

let activeStorePath = PRIMARY_STORE_PATH;

export function createEmptyWorkspace(): WorkspaceData {
  return {
    isSimulation: false,
    profile: {
      name: "",
      university: "",
      semester: 1,
      monthlyLivingCost: 1500000,
      monthlyAllowance: 1000000,
    },
    commitments: [],
    tasks: [],
    checkins: [],
  };
}

function formatOffsetDate(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().slice(0, 10);
}

/**
 * Studi kasus Raka Pratama langsung dari docs/prd.md dan docs/design.md.
 * Selalu ditandai isSimulation: true agar transparan di antarmuka (R-38).
 */
export function createRakaSimulationWorkspace(): WorkspaceData {
  const taskSpecs = [
    {
      id: "sim-task-1",
      title: "Revisi Proposal Metodologi Penelitian",
      deadline: formatOffsetDate(2),
      commitmentId: "sim-com-1",
      academicImpact: 5,
      financialImpact: 1,
      canDelegate: false,
    },
    {
      id: "sim-task-2",
      title: "Produksi 6 Konten Reels Klien UMKM B",
      deadline: formatOffsetDate(3),
      commitmentId: "sim-com-4",
      academicImpact: 1,
      financialImpact: 5,
      canDelegate: false,
    },
    {
      id: "sim-task-3",
      title: "Perizinan Ruangan & Logistik Event HIMA",
      deadline: formatOffsetDate(4),
      commitmentId: "sim-com-2",
      academicImpact: 1,
      financialImpact: 1,
      canDelegate: true,
    },
    {
      id: "sim-task-4",
      title: "Rapat Evaluasi Dekorasi Bulanan Divisi",
      deadline: formatOffsetDate(10),
      commitmentId: "sim-com-2",
      academicImpact: 1,
      financialImpact: 1,
      canDelegate: false,
    },
  ];

  const tasks = taskSpecs.map((spec) => {
    const scored = scoreAndClassifyTask(spec);
    return {
      ...spec,
      ...scored,
      status: "OPEN" as const,
    };
  });

  return {
    isSimulation: true,
    profile: {
      name: "Raka Pratama (Simulasi PRD)",
      university: "Studi Kasus Semester 6",
      semester: 6,
      monthlyLivingCost: 2200000,
      monthlyAllowance: 1200000,
    },
    commitments: [
      {
        id: "sim-com-1",
        title: "Kuliah & Belajar Mandiri (22 SKS)",
        category: "ACADEMIC",
        weeklyHours: 28,
        sks: 22,
        monthlyIncome: 0,
        isActive: true,
      },
      {
        id: "sim-com-2",
        title: "Pengurus Inti HIMA (Koordinator Event)",
        category: "ORGANIZATION",
        weeklyHours: 15,
        monthlyIncome: 0,
        isActive: true,
      },
      {
        id: "sim-com-3",
        title: "Klien UMKM A (Desain Feed Rutin)",
        category: "FREELANCE",
        weeklyHours: 7,
        monthlyIncome: 950000,
        isActive: true,
      },
      {
        id: "sim-com-4",
        title: "Klien UMKM B (Konten Reels Mingguan)",
        category: "FREELANCE",
        weeklyHours: 8,
        monthlyIncome: 750000,
        isActive: true,
      },
    ],
    tasks,
    checkins: [
      {
        id: "sim-chk-1",
        date: formatOffsetDate(-6),
        sleepHours: 6.2,
        stressLevel: 3,
        notes: "Awal pekan masih terkendali.",
      },
      {
        id: "sim-chk-2",
        date: formatOffsetDate(-5),
        sleepHours: 5.8,
        stressLevel: 3,
        notes: "Mulai lembur susun proposal dan brief event.",
      },
      {
        id: "sim-chk-3",
        date: formatOffsetDate(-4),
        sleepHours: 5.2,
        stressLevel: 4,
        notes: "Revisi klien UMKM B masuk mendadak.",
      },
      {
        id: "sim-chk-4",
        date: formatOffsetDate(-3),
        sleepHours: 5.0,
        stressLevel: 4,
        notes: "Rapat HIMA selesai larut malam.",
      },
      {
        id: "sim-chk-5",
        date: formatOffsetDate(-2),
        sleepHours: 4.5,
        stressLevel: 4,
        notes: "Kurang tidur, konsentrasi di kelas mulai turun.",
      },
      {
        id: "sim-chk-6",
        date: formatOffsetDate(-1),
        sleepHours: 4.0,
        stressLevel: 5,
        notes: "Tiga tenggat berdekatan mulai menekan.",
      },
      {
        id: "sim-chk-7",
        date: formatOffsetDate(0),
        sleepHours: 3.8,
        stressLevel: 5,
        notes: "Butuh segera memilih prioritas dan negosiasi.",
      },
    ],
  };
}

export async function readWorkspace(): Promise<WorkspaceData> {
  try {
    const raw = await fs.readFile(activeStorePath, "utf-8");
    const parsed = JSON.parse(raw) as WorkspaceData;
    if (
      parsed &&
      Array.isArray(parsed.commitments) &&
      Array.isArray(parsed.tasks) &&
      Array.isArray(parsed.checkins) &&
      parsed.profile
    ) {
      return parsed;
    }
    return createEmptyWorkspace();
  } catch {
    return createEmptyWorkspace();
  }
}

export async function writeWorkspace(data: WorkspaceData): Promise<void> {
  const serialized = JSON.stringify(data, null, 2);
  try {
    await fs.mkdir(path.dirname(activeStorePath), { recursive: true });
    await fs.writeFile(activeStorePath, serialized, "utf-8");
  } catch {
    activeStorePath = FALLBACK_STORE_PATH;
    await fs.writeFile(activeStorePath, serialized, "utf-8");
  }
}
