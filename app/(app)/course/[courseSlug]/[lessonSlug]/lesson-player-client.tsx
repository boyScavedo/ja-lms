"use client";

import { useState, useEffect } from "react";
import { useLMSStore } from "@/lib/store";
import Quiz from "@/components/quiz";
import LessonCheck from "@/components/lesson-check";
import type { QuizQuestion } from "@/lib/vault-parser";

interface LessonPlayerClientProps {
  courseSlug: string;
  lessonSlug: string;
  xpBase: number;
  expectedOutput: string;
  prerequisites: string[];
  quiz: QuizQuestion[];
  nextLessonSlug: string | null;
}

export default function LessonPlayerClient({
  courseSlug,
  lessonSlug,
  xpBase,
  expectedOutput,
  prerequisites,
  quiz,
  nextLessonSlug,
}: LessonPlayerClientProps) {
  const [quizPassed, setQuizPassed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { isPrerequisiteMet, setInProgress, setQuizPassed: storeSetQuizPassed } = useLMSStore();

  useEffect(() => { setMounted(true); }, []);

  // Before mount: treat as unlocked — server has no localStorage, so both SSR and
  // pre-hydration renders agree on the unlocked view, avoiding a DOM mismatch.
  const prereqsMet = !mounted || isPrerequisiteMet(prerequisites);

  useEffect(() => {
    if (prereqsMet) setInProgress(courseSlug, lessonSlug);
  }, [prereqsMet, courseSlug, lessonSlug, setInProgress]);

  if (!prereqsMet) {
    return (
      <div className="border border-[#1a1a1a] rounded-[2px] p-6 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-[#555] font-mono text-xs">🔒</span>
          <p className="font-mono text-xs text-[#555]">lesson locked</p>
        </div>
        <p className="font-mono text-xs text-[#444]">
          Complete the prerequisite lesson{prerequisites.length !== 1 ? "s" : ""} first:
        </p>
        <ul className="space-y-1">
          {prerequisites.map((p) => {
            const [c, l] = p.split("/");
            return (
              <li key={p}>
                <a
                  href={`/course/${c}/${l}`}
                  className="font-mono text-xs text-[#d4f600] hover:underline"
                >
                  → {p}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  function handleQuizPass(score: number) {
    setQuizPassed(true);
    storeSetQuizPassed(courseSlug, lessonSlug);
    // Persist quiz pass to DB
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseSlug,
        lessonSlug,
        status: "in_progress",
        quizScore: score,
      }),
    }).catch(() => {});
  }

  function handleQuizFail(_score: number) {
    setQuizPassed(false);
  }

  const hasQuiz = quiz && quiz.length > 0;

  return (
    <div className="space-y-6">
      {hasQuiz && !quizPassed && (
        <div className="space-y-3">
          <div className="border-b border-[#1a1a1a] pb-3">
            <p className="text-[10px] font-mono text-[#d4f600] uppercase tracking-widest">
              step 1 — knowledge check
            </p>
          </div>
          <Quiz
            courseSlug={courseSlug}
            lessonSlug={lessonSlug}
            questions={quiz}
            onPass={handleQuizPass}
            onFail={handleQuizFail}
          />
        </div>
      )}

      {hasQuiz && quizPassed && (
        <div className="flex items-center gap-2 text-xs font-mono text-[#d4f600]">
          <span>✓</span>
          <span>quiz passed — now try it yourself</span>
        </div>
      )}

      <div className="space-y-3">
        {hasQuiz && (
          <div className="border-b border-[#1a1a1a] pb-3">
            <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest">
              step 2 — hands-on check
            </p>
          </div>
        )}
        <LessonCheck
          courseSlug={courseSlug}
          lessonSlug={lessonSlug}
          nextLessonSlug={nextLessonSlug}
          xpBase={xpBase}
          expectedOutput={expectedOutput}
          quizPassed={!hasQuiz || quizPassed}
        />
      </div>
    </div>
  );
}
