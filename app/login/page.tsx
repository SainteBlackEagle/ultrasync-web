"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");
    setIsLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message || "Login failed. Please try again.");
      return;
    }

    router.push("/dashboard");
  };

  const handleMagicLink = async () => {
    setErrorMessage("");
    setInfoMessage("");

    if (!email) {
      setErrorMessage("Please enter your email before sending a magic link.");
      return;
    }

    setIsMagicLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setIsMagicLoading(false);

    if (error) {
      setErrorMessage(error.message || "Unable to send magic link.");
      return;
    }

    setInfoMessage("Magic link sent. Check your email to continue.");
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-50 flex flex-col items-center justify-center px-4 py-8 md:py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10 md:mb-12">
          <div className="mb-4">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Ultra<span className="text-amber-500">Sync</span>
            </h1>
          </div>
          <p className="text-neutral-400 text-base md:text-lg font-medium tracking-wide">
            Built for the Field. Powered by AI.
          </p>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 md:p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm text-neutral-200 font-medium">
                Work Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 rounded-md border border-neutral-700 bg-neutral-950 px-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm text-neutral-200 font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 rounded-md border border-neutral-700 bg-neutral-950 px-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-70 text-neutral-950 font-semibold text-base transition-colors"
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-800"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-neutral-900 text-neutral-500">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleMagicLink}
            disabled={isMagicLoading}
            className="w-full h-11 rounded-md border border-neutral-700 text-amber-400 hover:bg-neutral-800 disabled:opacity-70 font-medium transition-colors"
          >
            {isMagicLoading ? "Sending..." : "Send Magic Link"}
          </button>

          {errorMessage ? (
            <p className="mt-4 text-sm text-red-500">{errorMessage}</p>
          ) : null}
          {infoMessage ? (
            <p className="mt-4 text-sm text-emerald-400">{infoMessage}</p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
