import { connection } from "next/server";
import { getTemplatesByRole } from "@/lib/templates";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role");
  const templates = getTemplatesByRole(role);
  return Response.json({ templates });
}
