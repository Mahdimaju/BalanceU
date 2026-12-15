import {
  createEmptyWorkspace,
  createRakaSimulationWorkspace,
  readWorkspace,
  writeWorkspace,
} from "@/lib/store";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  if (body.action === "load_simulation") {
    const simulated = createRakaSimulationWorkspace();
    await writeWorkspace(simulated);
    return Response.json({ ok: true, mode: "simulation" });
  }

  if (body.action === "reset_empty") {
    const empty = createEmptyWorkspace();
    await writeWorkspace(empty);
    return Response.json({ ok: true, mode: "empty" });
  }

  return Response.json(
    { error: "Aksi tidak dikenali. Gunakan load_simulation atau reset_empty." },
    { status: 400 }
  );
}

export async function PATCH(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json(
      { error: "Format data profil tidak valid." },
      { status: 400 }
    );
  }

  const data = await readWorkspace();

  if (typeof body.name === "string") {
    data.profile.name = body.name.trim().slice(0, 80);
  }
  if (typeof body.university === "string") {
    data.profile.university = body.university.trim().slice(0, 100);
  }
  if (
    typeof body.semester === "number" &&
    Number.isFinite(body.semester) &&
    body.semester >= 1 &&
    body.semester <= 14
  ) {
    data.profile.semester = Math.round(body.semester);
  }
  if (
    typeof body.monthlyLivingCost === "number" &&
    Number.isFinite(body.monthlyLivingCost) &&
    body.monthlyLivingCost >= 0
  ) {
    data.profile.monthlyLivingCost = Math.round(body.monthlyLivingCost);
  }
  if (
    typeof body.monthlyAllowance === "number" &&
    Number.isFinite(body.monthlyAllowance) &&
    body.monthlyAllowance >= 0
  ) {
    data.profile.monthlyAllowance = Math.round(body.monthlyAllowance);
  }

  await writeWorkspace(data);
  return Response.json({ profile: data.profile });
}
