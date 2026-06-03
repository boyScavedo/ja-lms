"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <button
      onClick={logout}
      className="rounded-[2px] border border-[#2a2a2a] text-[#555] px-4 py-2 text-xs font-mono hover:border-red-500/30 hover:text-red-400 transition-colors"
    >
      logout
    </button>
  );
}
