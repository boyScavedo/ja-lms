"use client";

import { useState, useEffect } from "react";
import { useLMSStore } from "@/lib/store";

interface CourseProgressClientProps {
  courseSlug: string;
  totalLessons: number;
  totalXP: number;
}

export default function CourseProgressClient({
  courseSlug,
  totalLessons,
  totalXP,
}: CourseProgressClientProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const { courseProgress } = useLMSStore();

  // Before mount: use empty object so SSR and pre-hydration render the same 0% state.
  const courseLessons = mounted ? (courseProgress[courseSlug] ?? {}) : {};
  const completed = Object.values(courseLessons).filter(
    (l) => l.status === "completed"
  ).length;
  const earnedXP = Object.values(courseLessons).reduce(
    (sum, l) => sum + (l.xpEarned ?? 0),
    0
  );

  const pct = totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0;

  return (
    <div className="border border-[#1a1a1a] rounded-[2px]">
      <div className="px-4 py-2 border-b border-[#1a1a1a] flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#d4f600]/40" />
        <span className="text-[10px] font-mono text-[#555] ml-1">progress.sh</span>
        <span className="ml-auto text-[10px] font-mono text-[#d4f600]">{pct}%</span>
      </div>
      <div className="p-4 space-y-3">
        <div className="h-1 bg-[#1a1a1a] rounded-[1px] overflow-hidden">
          <div
            className="h-full progress-bar"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono text-[#555]">
          <span>
            {completed}/{totalLessons} lessons completed
          </span>
          <span>
            <span className="text-[#d4f600]">{earnedXP}</span>/{totalXP} XP earned
          </span>
        </div>
      </div>
    </div>
  );
}
