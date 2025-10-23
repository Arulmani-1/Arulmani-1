import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/jwt";

export async function POST() {
  await clearAuthCookie();
  return NextResponse.json({ ok: true });
}

export async function GET() {
  await clearAuthCookie();
  return NextResponse.json({ ok: true });
}
