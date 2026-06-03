"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useLMSStore } from "@/lib/store";
import XpPop from "./xp-pop";

interface LessonCheckProps {
  courseSlug: string;
  lessonSlug: string;
  nextLessonSlug: string | null;
  xpBase: number;
  expectedOutput: string;
  quizPassed: boolean;
}

type CheckState = "idle" | "worked" | "failed";

export default function LessonCheck({
  courseSlug,
  lessonSlug,
  nextLessonSlug,
  xpBase,
  expectedOutput,
  quizPassed,
}: LessonCheckProps) {
  const router = useRouter();
  const [state, setState] = useState<CheckState>("idle");
  const [xpEarned, setXpEarned] = useState(0);
  const [showXp, setShowXp] = useState(false);

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const { markLessonComplete, registerFailedAttempt, getLessonState } = useLMSStore();

  const _lessonState = getLessonState(courseSlug, lessonSlug);
  // Before mount: use empty defaults so SSR and pre-hydration renders match.
  // Zustand persist loads localStorage synchronously, so without this guard the
  // client would render persisted data during hydration while the server rendered empty.
  const lessonState = mounted
    ? _lessonState
    : { status: "available" as const, attempts: 0, xpEarned: 0, quizPassed: false };
  const alreadyComplete = lessonState.status === "completed";

  const handleWorked = useCallback(async () => {
    if (alreadyComplete) return;

    const earned = markLessonComplete(courseSlug, lessonSlug, xpBase);
    setXpEarned(earned);
    setState("worked");
    setShowXp(true);

    // Persist to DB
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseSlug,
        lessonSlug,
        status: "completed",
        attempts: lessonState.attempts,
        xpBase,
        quizScore: 1,
      }),
    }).catch(() => {});

    // Update user XP + streak in DB
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ totalXP: useLMSStore.getState().totalXP, activityToday: true }),
    }).catch(() => {});

    setTimeout(() => setShowXp(false), 1800);
  }, [alreadyComplete, courseSlug, lessonSlug, xpBase, lessonState.attempts, markLessonComplete]);

  const handleFailed = useCallback(async () => {
    if (alreadyComplete) return;

    registerFailedAttempt(courseSlug, lessonSlug);
    setState("failed");

    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseSlug,
        lessonSlug,
        status: "in_progress",
        attempts: lessonState.attempts + 1,
        xpBase,
      }),
    }).catch(() => {});

    // Scroll to top to re-read material
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Reset failed state after a moment
    setTimeout(() => setState("idle"), 3000);
  }, [alreadyComplete, courseSlug, lessonSlug, xpBase, lessonState.attempts, registerFailedAttempt]);

  if (alreadyComplete) {
    return (
      <div className="border border-[#d4f600]/20 rounded-[2px] bg-[#d4f600]/5 p-6 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#d4f600] uppercase tracking-widest">completed</p>
          <p className="font-mono text-sm text-[#e0e0e0]">
            You earned <span className="text-[#d4f600] font-bold">{lessonState.xpEarned} XP</span> from this lesson.
          </p>
        </div>
        {nextLessonSlug && (
          <button
            onClick={() => router.push(`/course/${courseSlug}/${nextLessonSlug}`)}
            className="flex-shrink-0 rounded-[2px] bg-[#d4f600] text-black px-5 py-2.5 text-xs font-mono font-bold hover:bg-white transition-colors"
          >
            next lesson →
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <XpPop xp={xpEarned} visible={showXp} />

      <div className="border border-[#1a1a1a] rounded-[2px] overflow-hidden">
        <div className="px-4 py-2 border-b border-[#1a1a1a] flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#d4f600]/40" />
          <span className="text-[10px] font-mono text-[#555] ml-1">check.sh</span>
          {lessonState.attempts > 0 && (
            <span className="ml-auto text-[10px] font-mono text-[#555]">
              {lessonState.attempts} attempt{lessonState.attempts !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest">
              expected output
            </p>
            <p className="font-mono text-sm text-[#e0e0e0] leading-relaxed">{expectedOutput}</p>
          </div>

          <div className="border-t border-[#1a1a1a] pt-5">
            <p className="font-mono text-xs text-[#555] mb-4">
              Try it yourself. Did it work?
            </p>

            {!quizPassed && (
              <p className="font-mono text-xs text-[#555] mb-4 p-3 border border-[#1a1a1a] rounded-[2px]">
                ↑ Complete the quiz above before checking your output.
              </p>
            )}

            <AnimatePresence mode="wait">
              {state === "failed" && (
                <motion.div
                  key="failed-msg"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 border border-red-500/30 bg-red-500/5 rounded-[2px] mb-4"
                >
                  <p className="font-mono text-xs text-red-400">
                    No worries. Review the material and try again. XP penalty: –20% per attempt.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex gap-3">
              <button
                onClick={handleWorked}
                disabled={!quizPassed}
                className="flex-1 rounded-[2px] bg-[#d4f600] text-black py-3 text-xs font-mono font-bold hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ✓ it worked
              </button>
              <button
                onClick={handleFailed}
                disabled={!quizPassed}
                className="flex-1 rounded-[2px] border border-[#2a2a2a] text-[#666] py-3 text-xs font-mono hover:border-red-500/40 hover:text-red-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ✗ it failed
              </button>
            </div>
          </div>

          {state === "worked" && nextLessonSlug && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-2"
            >
              <button
                onClick={() => router.push(`/course/${courseSlug}/${nextLessonSlug}`)}
                className="w-full rounded-[2px] border border-[#d4f600]/30 text-[#d4f600] py-2.5 text-xs font-mono font-bold hover:bg-[#d4f600]/5 transition-colors"
              >
                next lesson →
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}
