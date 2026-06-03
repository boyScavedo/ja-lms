"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calcXP } from "./utils";

interface LessonState {
  status: "available" | "in_progress" | "completed";
  attempts: number; // failed attempts before pass
  xpEarned: number;
  quizPassed: boolean;
}

interface LMSStore {
  // Optimistic UI state — durable writes go to DB via API
  totalXP: number;
  courseProgress: Record<string, Record<string, LessonState>>;
  // lesson key format: "courseSlug/lessonSlug"

  // Actions
  registerFailedAttempt: (courseSlug: string, lessonSlug: string) => void;
  markLessonComplete: (courseSlug: string, lessonSlug: string, baseXP: number) => number;
  setQuizPassed: (courseSlug: string, lessonSlug: string) => void;
  setInProgress: (courseSlug: string, lessonSlug: string) => void;
  getLessonState: (courseSlug: string, lessonSlug: string) => LessonState;
  isPrerequisiteMet: (prereqs: string[]) => boolean;
  resetProgress: () => void;
}

const defaultLessonState = (): LessonState => ({
  status: "available",
  attempts: 0,
  xpEarned: 0,
  quizPassed: false,
});

export const useLMSStore = create<LMSStore>()(
  persist(
    (set, get) => ({
      totalXP: 0,
      courseProgress: {},

      getLessonState(courseSlug, lessonSlug) {
        return get().courseProgress[courseSlug]?.[lessonSlug] ?? defaultLessonState();
      },

      setInProgress(courseSlug, lessonSlug) {
        set((s) => {
          const course = s.courseProgress[courseSlug] ?? {};
          const lesson = course[lessonSlug] ?? defaultLessonState();
          if (lesson.status === "completed") return s;
          return {
            courseProgress: {
              ...s.courseProgress,
              [courseSlug]: {
                ...course,
                [lessonSlug]: { ...lesson, status: "in_progress" },
              },
            },
          };
        });
      },

      setQuizPassed(courseSlug, lessonSlug) {
        set((s) => {
          const course = s.courseProgress[courseSlug] ?? {};
          const lesson = course[lessonSlug] ?? defaultLessonState();
          return {
            courseProgress: {
              ...s.courseProgress,
              [courseSlug]: {
                ...course,
                [lessonSlug]: { ...lesson, quizPassed: true },
              },
            },
          };
        });
      },

      registerFailedAttempt(courseSlug, lessonSlug) {
        set((s) => {
          const course = s.courseProgress[courseSlug] ?? {};
          const lesson = course[lessonSlug] ?? defaultLessonState();
          return {
            courseProgress: {
              ...s.courseProgress,
              [courseSlug]: {
                ...course,
                [lessonSlug]: {
                  ...lesson,
                  attempts: lesson.attempts + 1,
                  status: "in_progress",
                },
              },
            },
          };
        });
      },

      markLessonComplete(courseSlug, lessonSlug, baseXP) {
        const state = get();
        const lesson = state.getLessonState(courseSlug, lessonSlug);
        if (lesson.status === "completed") return lesson.xpEarned;

        const earned = calcXP(baseXP, lesson.attempts);

        set((s) => {
          const course = s.courseProgress[courseSlug] ?? {};
          const existing = course[lessonSlug] ?? defaultLessonState();
          return {
            totalXP: s.totalXP + earned,
            courseProgress: {
              ...s.courseProgress,
              [courseSlug]: {
                ...course,
                [lessonSlug]: {
                  ...existing,
                  status: "completed",
                  xpEarned: earned,
                },
              },
            },
          };
        });

        return earned;
      },

      isPrerequisiteMet(prereqs) {
        if (!prereqs || prereqs.length === 0) return true;
        const state = get();
        return prereqs.every((prereq) => {
          const [courseSlug, lessonSlug] = prereq.split("/");
          return state.courseProgress[courseSlug]?.[lessonSlug]?.status === "completed";
        });
      },

      resetProgress() {
        set({ totalXP: 0, courseProgress: {} });
      },
    }),
    {
      name: "ja-lms-progress",
      version: 1,
    }
  )
);
