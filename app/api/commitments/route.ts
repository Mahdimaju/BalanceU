import { connection } from "next/server";
import { sksToWeeklyHours } from "@/lib/balance";
import { readWorkspace, writeWorkspace } from "@/lib/store";
import type { Commitment, CommitmentCategory } from "@/lib/types";

const VALID_CATEGORIES = new Set<CommitmentCategory>([
  "ACADEMIC",
  "ORGANIZATION",
  "FREELANCE",
]);

export async function GET() {
  await connection();
  const data = await readWorkspace();
  return Response.json({ commitments: data.commitments });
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
  const category = body.category as CommitmentCategory;
  const sksRaw =
    typeof body.sks === "number" && Number.isFinite(body.sks)
      ? Math.round(body.sks)
      : undefined;
  const hoursInput =
    typeof body.weeklyHours === "number" && Number.isFinite(body.weeklyHours)
      ? body.weeklyHours
      : sksRaw !== undefined
        ? sksToWeeklyHours(sksRaw)
        : NaN;
  const monthlyIncome =
    typeof body.monthlyIncome === "number" && Number.isFinite(body.monthlyIncome)
      ? Math.max(0, Math.round(body.monthlyIncome))
      : 0;

  if (!title || title.length > 120) {
    return Response.json(
      { error: "Nama komitmen wajib diisi (maksimal 120 karakter)." },
      { status: 400 }
    );
  }
  if (!VALID_CATEGORIES.has(category)) {
    return Response.json(
      { error: "Kategori komitmen harus ACADEMIC, ORGANIZATION, atau FREELANCE." },
      { status: 400 }
    );
  }
  if (!Number.isFinite(hoursInput) || hoursInput <= 0 || hoursInput > 100) {
    return Response.json(
      { error: "Estimasi jam per minggu harus antara 1 sampai 100 jam." },
      { status: 400 }
    );
  }

  const data = await readWorkspace();
  const created: Commitment = {
    id: `com-${crypto.randomUUID().slice(0, 8)}`,
    title,
    category,
    weeklyHours: Number(hoursInput.toFixed(1)),
    sks: category === "ACADEMIC" ? sksRaw : undefined,
    monthlyIncome: category === "FREELANCE" ? monthlyIncome : 0,
    isActive: true,
  };

  data.commitments.unshift(created);
  await writeWorkspace(data);

  return Response.json({ commitment: created }, { status: 201 });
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
  if (!id) {
    return Response.json({ error: "ID komitmen wajib diisi." }, { status: 400 });
  }

  const data = await readWorkspace();
  const target = data.commitments.find((item) => item.id === id);
  if (!target) {
    return Response.json(
      { error: "Komitmen tidak ditemukan." },
      { status: 404 }
    );
  }

  if (typeof body.isActive === "boolean") {
    target.isActive = body.isActive;
  }
  if (typeof body.title === "string" && body.title.trim()) {
    target.title = body.title.trim().slice(0, 120);
  }
  if (
    typeof body.weeklyHours === "number" &&
    Number.isFinite(body.weeklyHours) &&
    body.weeklyHours > 0 &&
    body.weeklyHours <= 100
  ) {
    target.weeklyHours = Number(body.weeklyHours.toFixed(1));
  }
  if (
    typeof body.monthlyIncome === "number" &&
    Number.isFinite(body.monthlyIncome) &&
    body.monthlyIncome >= 0
  ) {
    target.monthlyIncome = Math.round(body.monthlyIncome);
  }

  await writeWorkspace(data);
  return Response.json({ commitment: target });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "ID komitmen wajib diisi." }, { status: 400 });
  }

  const data = await readWorkspace();
  const before = data.commitments.length;
  data.commitments = data.commitments.filter((item) => item.id !== id);

  if (data.commitments.length === before) {
    return Response.json(
      { error: "Komitmen tidak ditemukan." },
      { status: 404 }
    );
  }

  await writeWorkspace(data);
  return Response.json({ deletedId: id });
}
