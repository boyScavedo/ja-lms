export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/db";
import { lessonProgress, activityLog } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { calcXP } from "@/lib/utils";

export async function GET() {
  try {
    const progress = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, 1));
    return NextResponse.json(progress);
  } catch {
    return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json() as {
      courseSlug: string;
      lessonSlug: string;
      status: "in_progress" | "completed";
      attempts?: number;
      xpBase?: number;
      quizScore?: number;
    };

    const { courseSlug, lessonSlug, status, attempts = 0, xpBase = 0, quizScore } = body;
    const xpEarned = status === "completed" ? calcXP(xpBase, attempts) : 0;

    // Fire-and-forget — Zustand is source of truth until DB is connected
    (async () => {
      try {
        const existing = await db
          .select()
          .from(lessonProgress)
          .where(
            and(
              eq(lessonProgress.userId, 1),
              eq(lessonProgress.courseSlug, courseSlug),
              eq(lessonProgress.lessonSlug, lessonSlug)
            )
          )
          .limit(1);

        if (existing.length > 0) {
          await db
            .update(lessonProgress)
            .set({
              status,
              attempts,
              xpEarned: status === "completed" ? xpEarned : existing[0].xpEarned,
              xpBase,
              quizScore,
              completedAt: status === "completed" ? new Date() : existing[0].completedAt,
              updatedAt: new Date(),
            })
            .where(eq(lessonProgress.id, existing[0].id));
        } else {
          await db.insert(lessonProgress).values({
            userId: 1,
            courseSlug,
            lessonSlug,
            status,
            attempts,
            xpEarned,
            xpBase,
            quizScore,
            completedAt: status === "completed" ? new Date() : null,
          });
        }

        if (status === "completed") {
          await db.insert(activityLog).values({
            userId: 1,
            type: "lesson_complete",
            courseSlug,
            lessonSlug,
            metadata: { xpEarned, attempts, quizScore },
          });
        }
      } catch {}
    })();

    return NextResponse.json({ ok: true, xpEarned });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Save failed" }, { status: 500 });
  }
}
