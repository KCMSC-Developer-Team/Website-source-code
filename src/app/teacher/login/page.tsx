"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
export default function TeacherLoginPage() {
  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await signIn("credentials", {
      email: staffId.trim(),
      password,
      redirect: false,
    });
    if (r?.error) {
      setError(
        r.error === "TooManyAttempts"
          ? "Too many failed attempts. Please try again in 15 minutes."
          : "Invalid Employee ID or password, or the account is inactive.",
      );
      setBusy(false);
      return;
    }
    router.push("/teacher/dashboard");
    router.refresh();
  }
  return (
    <AuthShell
      portal="teacher"
      title="Sign in"
      subtitle="Use your Employee ID. Your initial password is also your Employee ID."
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
            {error}
          </p>
        )}
        <label className="block text-sm font-medium text-[#414741]">
          Employee ID
          <input
            required
            autoComplete="username"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className="kc-input mt-2"
          />
        </label>
        <label className="block text-sm font-medium text-[#414741]">
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="kc-input mt-2"
          />
        </label>
        <button disabled={busy} className="kc-btn kc-btn-primary w-full">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
