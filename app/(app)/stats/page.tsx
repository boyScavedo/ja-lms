export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/db";
import { lessonProgress, activityLog, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCourses } from "@/lib/vault-parser";
import { formatDate } from "@/lib/utils";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/animated-section";

export const metadata: Metadata = { title: "Stats" };

// No force-dynamic — let Suspense handle streaming instead

async function StatsContent() {
  const courses = getCourses();

  const [user, progress, recentActivity] = await Promise.all([
    db.select().from(users).where(eq(users.id, 1)).limit(1),
    db.select().from(lessonProgress).where(eq(lessonProgress.userId, 1)),
    db
      .select()
      .from(activityLog)
      .where(eq(activityLog.userId, 1))
      .orderBy(desc(activityLog.createdAt))
      .limit(20),
  ]);

  const u = user[0] ?? null;
  const completed = progress.filter((p) => p.status === "completed");
  const totalEarned = completed.reduce((s, p) => s + p.xpEarned, 0);
  const scoredLessons = completed.filter((p) => p.quizScore != null);
  const avgQuizScore =
    scoredLessons.length > 0
      ? scoredLessons.reduce((s, p) => s + (p.quizScore ?? 0), 0) / scoredLessons.length
      : null;

  const courseBreakdown = courses.map((course) => {
    const cp = progress.filter((p) => p.courseSlug === course.slug);
    const done = cp.filter((p) => p.status === "completed").length;
    const earned = cp.reduce((s, p) => s + p.xpEarned, 0);
    return { course, done, earned };
  });

  return (
    <div className="space-y-10">
      {/* Top metrics */}
      <FadeUp>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "total xp", value: (u?.totalXP ?? totalEarned).toLocaleString(), accent: true },
            { label: "lessons done", value: completed.length, accent: false },
            { label: "streak", value: `${u?.streak ?? 0}d`, accent: false },
            { label: "best streak", value: `${u?.longestStreak ?? 0}d`, accent: false },
          ].map(({ label, value, accent }) => (
            <div key={label} className="border border-[#1a1a1a] rounded-[2px] p-4 space-y-1">
              <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest">{label}</p>
              <p className={`font-black text-2xl font-mono ${accent ? "text-[#d4f600]" : "text-[#e0e0e0]"}`}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </FadeUp>

      {avgQuizScore !== null && (
        <FadeUp delay={1}>
          <div className="border border-[#1a1a1a] rounded-[2px] p-4 flex items-center gap-6">
            <div className="space-y-0.5">
              <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest">avg quiz score</p>
              <p className="font-black text-3xl font-mono text-[#e0e0e0]">
                {Math.round(avgQuizScore * 100)}
                <span className="text-[#555] text-lg">%</span>
              </p>
            </div>
            <div className="flex-1 h-2 bg-[#1a1a1a] rounded-[1px] overflow-hidden">
              <div className="h-full progress-bar" style={{ width: `${Math.round(avgQuizScore * 100)}%` }} />
            </div>
          </div>
        </FadeUp>
      )}

      {/* Per-course breakdown */}
      <section className="space-y-4">
        <FadeUp>
          <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest border-b border-[#1a1a1a] pb-3">
            course breakdown
          </p>
        </FadeUp>
        <StaggerContainer className="space-y-2">
          {courseBreakdown.map(({ course, done, earned }) => {
            const pct = course.lessons.length > 0 ? Math.round((done / course.lessons.length) * 100) : 0;
            return (
              <StaggerItem key={course.slug}>
                <div className="border border-[#1a1a1a] rounded-[2px] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{course.meta.icon}</span>
                      <span className="font-mono text-sm text-[#e0e0e0]">{course.meta.title}</span>
                    </div>
                    <span className="font-mono text-xs text-[#555]">
                      {done}/{course.lessons.length} · <span className="text-[#d4f600]">{earned} XP</span>
                    </span>
                  </div>
                  <div className="h-1 bg-[#1a1a1a] rounded-[1px] overflow-hidden">
                    <div className="h-full progress-bar" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {recentActivity.length > 0 && (
        <section className="space-y-4">
          <FadeUp>
            <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest border-b border-[#1a1a1a] pb-3">
              recent activity
            </p>
          </FadeUp>
          <StaggerContainer className="space-y-1">
            {recentActivity.map((event) => (
              <StaggerItem key={event.id}>
                <div className="flex items-center justify-between py-2 border-b border-[#0d0d0d]">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-[#555] w-24 shrink-0">
                      {formatDate(event.createdAt)}
                    </span>
                    <span className={`text-xs font-mono ${
                      event.type === "lesson_complete" ? "text-[#d4f600]"
                      : event.type === "quiz_fail" ? "text-red-400"
                      : "text-[#666]"
                    }`}>
                      {event.type.replace(/_/g, " ")}
                    </span>
                    {event.lessonSlug && (
                      <span className="text-xs font-mono text-[#444]">{event.lessonSlug}</span>
                    )}
                  </div>
                  {(() => {
                    const m = event.metadata;
                    if (m && typeof m === "object" && "xpEarned" in m) {
                      return (
                        <span className="text-[10px] font-mono text-[#d4f600]">
                          +{(m as { xpEarned: number }).xpEarned} XP
                        </span>
                      );
                    }
                  })()}
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      )}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="border border-[#1a1a1a] rounded-[2px] p-4 space-y-2 animate-pulse">
            <div className="h-2 w-16 bg-[#1a1a1a] rounded" />
            <div className="h-7 w-12 bg-[#1a1a1a] rounded" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="border border-[#1a1a1a] rounded-[2px] p-4 h-20 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function StatsPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14 w-full space-y-10">
      <FadeUp>
        <div className="space-y-2">
          <p className="text-[10px] font-mono text-[#d4f600] uppercase tracking-widest">~/stats</p>
          <h1 className="font-black text-4xl text-[#e0e0e0] font-mono">
            learning<span className="text-[#d4f600]">_</span>stats
          </h1>
        </div>
      </FadeUp>

      <Suspense fallback={<StatsSkeleton />}>
        <StatsContent />
      </Suspense>
    </div>
  );
}
