"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { AuthShell } from "@/components/auth/AuthShell";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
        callbackUrl: "/admin",
      });
      if (!result || result.error) {
        if (result?.error === "TooManyAttempts") setError("Too many failed attempts. Please try again later.");
        else if (result?.error === "Configuration") setError("Authentication is not configured correctly. Check the server environment.");
        else setError("Incorrect email or password.");
        return;
      }
      router.replace(result.url || "/admin");
      router.refresh();
    } catch (err) {
      console.error("KCMSC login failed:", err);
      setError("The sign-in request could not be completed. Check the development server terminal for the exact error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      portal="admin"
      title="Sign in"
      subtitle="Administration panel"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-[#414741]">Email address</label>
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@kcmsc.edu.bd" className="kc-input" />
        </div>
        <div>
          <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-[#414741]">Password</label>
          <div className="relative">
            <input id="admin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="kc-input pr-12" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[#8a918b] transition hover:text-[#176b45]">{showPassword ? <FiEyeOff /> : <FiEye />}</button>
          </div>
        </div>

        {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{error}</div>}

        <button type="submit" disabled={loading} className="kc-btn kc-btn-primary w-full">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
