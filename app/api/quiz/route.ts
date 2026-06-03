export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/db";
import { quizAttempts } from "@/db/schema";
import { getLesson } from "@/lib/vault-parser";

export async function POST(req: Request) {
  try {
    const body = await req.json() as {
      courseSlug: string;
      lessonSlug: string;
      answers: number[];
    };

    const { courseSlug, lessonSlug, answers } = body;

    const lesson = getLesson(courseSlug, lessonSlug);
    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const quiz = lesson.frontmatter.quiz;
    if (!quiz || quiz.length === 0) {
      // No quiz — auto-pass
      return NextResponse.json({ score: 1, passed: true, total: 0, correct: 0 });
    }

    let correct = 0;
    for (let i = 0; i < quiz.length; i++) {
      if (answers[i] === quiz[i].answer) correct++;
    }
    const score = correct / quiz.length;
    const passed = score >= 0.6;

    // Fire-and-forget — DB unavailable (no DATABASE_URL yet) must not block the response
    db.insert(quizAttempts).values({
      userId: 1,
      courseSlug,
      lessonSlug,
      answers,
      score,
      passed,
    }).catch(() => {});

    return NextResponse.json({ score, passed, total: quiz.length, correct });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Quiz submission failed" }, { status: 500 });
  }
}
