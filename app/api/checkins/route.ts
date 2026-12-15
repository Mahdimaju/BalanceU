import { connection } from "next/server";
import { readWorkspace, writeWorkspace } from "@/lib/store";
import type { DailyCheckin } from "@/lib/types";

export async function GET() {
  await connection();
  const data = await readWorkspace();
  return Response.json({ checkins: data.checkins });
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

  const sleepHours = Number(body.sleepHours);
  const stressLevel = Number(body.stressLevel);
  const notes =
    typeof body.notes === "string" ? body.notes.trim().slice(0, 240) : "";
  const date =
    typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
      ? body.date
      : new Date().toISOString().slice(0, 10);

  if (!Number.isFinite(sleepHours) || sleepHours < 0 || sleepHours > 16) {
    return Response.json(
      { error: "Jam tidur harus antara 0 sampai 16 jam." },
      { status: 400 }
    );
  }
  if (!Number.isFinite(stressLevel) || stressLevel < 1 || stressLevel > 5) {
    return Response.json(
      { error: "Tingkat stres harus berada di skala 1 sampai 5." },
      { status: 400 }
    );
  }

  const data = await readWorkspace();
  const existingIndex = data.checkins.findIndex((item) => item.date === date);

  const entry: DailyCheckin = {
    id:
      existingIndex >= 0
        ? data.checkins[existingIndex].id
        : `chk-${crypto.randomUUID().slice(0, 8)}`,
    date,
    sleepHours: Number(sleepHours.toFixed(1)),
    stressLevel: Math.round(stressLevel),
    notes,
  };

  if (existingIndex >= 0) {
    data.checkins[existingIndex] = entry;
  } else {
    data.checkins.push(entry);
  }

  data.checkins.sort((a, b) => a.date.localeCompare(b.date));
  await writeWorkspace(data);

  return Response.json({ checkin: entry }, { status: 201 });
}
