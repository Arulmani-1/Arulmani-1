"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/Input";

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setStep("verify");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, password, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-sm items-center justify-center p-4">
      {step === "form" ? (
        <form onSubmit={requestOtp} className="w-full space-y-4 rounded-lg border p-6">
          <h1 className="text-xl font-semibold">Sign up</h1>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input label="Name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input
            label="Password"
            type="password"
            passwordToggle
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-black px-4 py-2 text-white disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
          <p className="text-sm text-zinc-600">
            Already have an account? <a className="underline" href="/login">Login</a>
          </p>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="w-full space-y-4 rounded-lg border p-6">
          <h1 className="text-xl font-semibold">Verify Email</h1>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <p className="text-sm text-zinc-700">Enter the 6-digit code sent to {email}</p>
          <Input label="OTP Code" type="text" value={code} onChange={(e) => setCode(e.target.value)} required />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-black px-4 py-2 text-white disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify & Create Account"}
          </button>
          <button type="button" onClick={() => setStep("form")} className="text-sm underline">
            Back
          </button>
        </form>
      )}
    </div>
  );
}
