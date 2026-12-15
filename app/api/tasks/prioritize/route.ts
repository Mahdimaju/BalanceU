import { connection } from "next/server";
import { scoreAndClassifyTask } from "@/lib/balance";
import { readWorkspace, writeWorkspace } from "@/lib/store";
import type { CrisisTask } from "@/lib/types";

export async function GET() {
  await connection();
  const data = await readWorkspace();
  return Response.json({ tasks: data.tasks });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json(
      { error: "Format data tidak valid." },
      { status: 400 }
    );
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const deadline = typeof body.deadline === "string" ? body.deadline.trim() : "";
  const academicImpact = Number(body.academicImpact);
  const financialImpact = Number(body.financialImpact);
  const canDelegate = Boolean(body.canDelegate);

  if (!title || title.length > 140) {
    return Response.json(
      { error: "Judul tugas krisis wajib diisi (maksimal 140 karakter)." },
      { status: 400 }
    );
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    return Response.json(
      { error: "Tenggat waktu harus diisi dengan format tanggal valid." },
      { status: 400 }
    );
  }
  if (
    !Number.isFinite(academicImpact) ||
    academicImpact < 1 ||
    academicImpact > 5 ||
    !Number.isFinite(financialImpact) ||
    financialImpact < 1 ||
    financialImpact > 5
  ) {
    return Response.json(
      { error: "Skala dampak akademik dan finansial harus 1 sampai 5." },
      { status: 400 }
    );
  }

  const scored = scoreAndClassifyTask({
    academicImpact,
    financialImpact,
    canDelegate,
    deadline,
  });

  const task: CrisisTask = {
    id: `tsk-${crypto.randomUUID().slice(0, 8)}`,
    title,
    deadline,
    commitmentId:
      typeof body.commitmentId === "string" ? body.commitmentId : undefined,
    academicImpact: Math.round(academicImpact),
    financialImpact: Math.round(financialImpact),
    canDelegate,
    priorityScore: scored.priorityScore,
    action: scored.action,
    reason: scored.reason,
    suggestedRole: scored.suggestedRole,
    status: "OPEN",
  };

  const data = await readWorkspace();
  data.tasks.unshift(task);
  await writeWorkspace(data);

  return Response.json({ task }, { status: 201 });
}

export async function PATCH(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json(
      { error: "Format data tidak valid." },
      { status: 400 }
    );
  }

  const id = typeof body.id === "string" ? body.id : "";
  const status = body.status === "DONE" ? "DONE" : body.status === "OPEN" ? "OPEN" : null;
  if (!id || !status) {
    return Response.json(
      { error: "ID tugas dan status (OPEN/DONE) wajib diisi." },
      { status: 400 }
    );
  }

  const data = await readWorkspace();
  const target = data.tasks.find((item) => item.id === id);
  if (!target) {
    return Response.json({ error: "Tugas tidak ditemukan." }, { status: 404 });
  }

  target.status = status;
  await writeWorkspace(data);

  return Response.json({ task: target });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "ID tugas wajib diisi." }, { status: 400 });
  }

  const data = await readWorkspace();
  const before = data.tasks.length;
  data.tasks = data.tasks.filter((item) => item.id !== id);
  if (data.tasks.length === before) {
    return Response.json({ error: "Tugas tidak ditemukan." }, { status: 404 });
  }

  await writeWorkspace(data);
  return Response.json({ deletedId: id });
}
