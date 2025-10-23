import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyOtpSchema } from "@/lib/validators";
import bcrypt from "bcryptjs";
import { signAuthToken, setAuthCookie } from "@/lib/jwt";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const { email, code, password, name } = parsed.data;

    const otp = await prisma.otpCode.findFirst({
      where: { email, code, consumed: false },
      orderBy: { createdAt: "desc" },
    });

    if (!otp || otp.expiresAt < new Date()) {
      return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, passwordHash, name },
    });

    await prisma.otpCode.update({ where: { id: otp.id }, data: { consumed: true } });

    const token = signAuthToken({ userId: user.id, email: user.email });
    await setAuthCookie(token);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Verify OTP error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
