import { NextResponse } from "next/server";
import { readContent, validateContent, writeContent } from "@/lib/content";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readContent();
  return NextResponse.json(content);
}

export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  const content = validateContent(body);
  if (!content) {
    return NextResponse.json({ error: "Contenu invalide" }, { status: 400 });
  }
  await writeContent(content);
  return NextResponse.json({ ok: true });
}
