"use client";

import { useLMSStore } from "@/lib/store";

export default function DashboardClient() {
  const { totalXP, courseProgress } = useLMSStore();

  const completedLessons = Object.values(courseProgress).flatMap((c) =>
    Object.values(c).filter((l) => l.status === "completed")
  );

  const totalCompleted = completedLessons.length;

  return (
    <div className="border border-[#1a1a1a] rounded-[2px]">
      <div className="px-4 py-2 border-b border-[#1a1a1a] flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#d4f600]/40" />
        <span className="text-[10px] font-mono text-[#555] ml-1">progress.json</span>
      </div>
      <div className="p-4 flex flex-wrap gap-8 font-mono text-sm">
        <div className="space-y-0.5">
          <p className="text-[10px] text-[#555] uppercase tracking-widest">total xp</p>
          <p className="text-[#d4f600] font-black text-2xl">{totalXP.toLocaleString()}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[10px] text-[#555] uppercase tracking-widest">lessons done</p>
          <p className="text-[#e0e0e0] font-bold text-2xl">{totalCompleted}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[10px] text-[#555] uppercase tracking-widest">courses started</p>
          <p className="text-[#e0e0e0] font-bold text-2xl">
            {Object.keys(courseProgress).length}
          </p>
        </div>
      </div>
    </div>
  );
}
