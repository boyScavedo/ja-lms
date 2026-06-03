"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) {
      // Full navigation — proxy re-evaluates cookie server-side
      window.location.href = "/";
    } else {
      setError("Invalid password.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden bg-[#0a0a0a]">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(212,246,0,0.04) 0%, transparent 60%)",
        }}
      />
      <div className="w-full max-w-sm relative z-10">
        <div className="border border-[#1a1a1a] rounded-[2px]">
          <div className="px-4 py-2 border-b border-[#1a1a1a] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#d4f600]/40" />
            <span className="text-[10px] font-mono text-[#555] ml-1">auth.sh</span>
          </div>
          <div className="p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-[10px] text-[#555] font-mono uppercase tracking-widest">
                ~/ja.learn
              </p>
              <h1 className="font-black text-2xl text-[#e0e0e0] font-mono">
                sign<span className="text-[#d4f600]">_</span>in
              </h1>
              <p className="text-xs font-mono text-[#444]">
                enter your password to access your learning space
              </p>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <input
                type="password"
                required
                placeholder="password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[2px] border border-[#2a2a2a] bg-[#0d0d0d] px-4 py-3 text-sm text-[#e0e0e0] placeholder:text-[#333] font-mono focus:outline-none focus:border-[#d4f600]/50 transition-colors"
              />
              {error && (
                <p className="text-xs font-mono text-red-400">
                  <span className="text-[#555]">$</span> {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-[2px] bg-[#d4f600] text-black py-3 text-xs font-mono font-bold hover:bg-white transition-colors disabled:opacity-50"
              >
                {loading ? "authenticating…" : "authenticate →"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
