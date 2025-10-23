import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requestOtpSchema } from "@/lib/validators";
import { addMinutes } from "date-fns";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";

async function sendEmailDev(to: string, subject: string, text: string) {
  // Dev transport: log to console if SMTP not configured
  if (!process.env.EMAIL_SERVER_HOST) {
    console.log("[DEV EMAIL] to:", to, "subject:", subject, "text:", text);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: Number(process.env.EMAIL_SERVER_PORT || 1025),
    auth: process.env.EMAIL_SERVER_USER
      ? {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        }
      : undefined,
  } as any);
  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, text });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const { email, name, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    // Upsert a pending OTP record; we temporarily store password hash for convenience
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = addMinutes(new Date(), 10);
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.otpCode.create({
      data: { email, code, expiresAt, consumed: false },
    });

    await sendEmailDev(
      email,
      "Your verification code",
      `Hi ${name}, your OTP code is ${code}. It expires in 10 minutes.`
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Request OTP error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
