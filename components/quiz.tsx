"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { QuizQuestion } from "@/lib/vault-parser";

interface QuizProps {
  courseSlug: string;
  lessonSlug: string;
  questions: QuizQuestion[];
  onPass: (score: number) => void;
  onFail: (score: number) => void;
}

type QuizState = "idle" | "submitting" | "passed" | "failed";

export default function Quiz({ courseSlug, lessonSlug, questions, onPass, onFail }: QuizProps) {
  const [answers, setAnswers] = useState<number[]>(Array(questions.length).fill(-1));
  const [state, setState] = useState<QuizState>("idle");
  const [result, setResult] = useState<{ score: number; correct: number; total: number } | null>(null);

  const allAnswered = answers.every((a) => a !== -1);

  async function submit() {
    if (!allAnswered) return;
    setState("submitting");

    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, lessonSlug, answers }),
      });
      const data = await res.json();
      setResult(data);

      if (data.passed) {
        setState("passed");
        onPass(data.score);
      } else {
        setState("failed");
        onFail(data.score);
      }
    } catch {
      setState("idle");
    }
  }

  function retry() {
    setAnswers(Array(questions.length).fill(-1));
    setState("idle");
    setResult(null);
  }

  if (questions.length === 0) return null;

  return (
    <div className="border border-[#1a1a1a] rounded-[2px] overflow-hidden">
      <div className="px-4 py-2 border-b border-[#1a1a1a] flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#d4f600]/40" />
        <span className="text-[10px] font-mono text-[#555] ml-1">quiz.json</span>
        <span className="ml-auto text-[10px] font-mono text-[#555]">
          {questions.length} question{questions.length !== 1 ? "s" : ""} · pass ≥ 60%
        </span>
      </div>

      <div className="p-6 space-y-6">
        <AnimatePresence mode="wait">
          {state === "passed" && result && (
            <motion.div
              key="passed"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4 border border-[#d4f600]/30 bg-[#d4f600]/5 rounded-[2px]"
            >
              <span className="text-[#d4f600] font-mono text-lg">✓</span>
              <div>
                <p className="font-mono font-bold text-[#d4f600] text-sm">Quiz passed!</p>
                <p className="font-mono text-xs text-[#666]">
                  {result.correct}/{result.total} correct ({Math.round(result.score * 100)}%)
                </p>
              </div>
            </motion.div>
          )}

          {state === "failed" && result && (
            <motion.div
              key="failed"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3 p-4 border border-red-500/30 bg-red-500/5 rounded-[2px]">
                <span className="text-red-400 font-mono text-lg">✗</span>
                <div>
                  <p className="font-mono font-bold text-red-400 text-sm">Quiz failed</p>
                  <p className="font-mono text-xs text-[#666]">
                    {result.correct}/{result.total} correct ({Math.round(result.score * 100)}%) — need 60%
                  </p>
                </div>
              </div>
              <p className="font-mono text-xs text-[#555]">
                Review the material above and try again.
              </p>
              <button
                onClick={retry}
                className="rounded-[2px] border border-[#2a2a2a] text-[#666] px-5 py-2 text-xs font-mono hover:border-[#555] hover:text-[#999] transition-colors"
              >
                retry quiz
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {(state === "idle" || state === "submitting") && (
          <div className="space-y-6">
            {questions.map((q, qi) => (
              <div key={qi} className="space-y-3">
                <p className="font-mono text-sm text-[#e0e0e0]">
                  <span className="text-[#555]">{qi + 1}.</span> {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => {
                        const next = [...answers];
                        next[qi] = oi;
                        setAnswers(next);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-[2px] border text-xs font-mono transition-all ${
                        answers[qi] === oi
                          ? "border-[#d4f600]/60 bg-[#d4f600]/8 text-[#d4f600]"
                          : "border-[#1a1a1a] text-[#666] hover:border-[#333] hover:text-[#999]"
                      }`}
                    >
                      <span className="text-[#444] mr-2">
                        {String.fromCharCode(65 + oi)}.
                      </span>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <button
              onClick={submit}
              disabled={!allAnswered || state === "submitting"}
              className="rounded-[2px] bg-[#d4f600] text-black px-6 py-2.5 text-xs font-mono font-bold hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {state === "submitting" ? "checking…" : "submit answers →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
