export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { db } from "@/db";
import { users, lessonProgress, activityLog } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCourses } from "@/lib/vault-parser";
import { formatDate } from "@/lib/utils";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/animated-section";
import LogoutButton from "./logout-button";

export default async function AdminPage() {
  const admin = await isAdmin();
  if (!admin) redirect("/admin/login");

  const courses = getCourses();

  let user = null;
  let progress: typeof import("@/db/schema").lessonProgress.$inferSelect[] = [];
  let activity: typeof import("@/db/schema").activityLog.$inferSelect[] = [];

  try {
    [user, progress, activity] = await Promise.all([
      db.select().from(users).where(eq(users.id, 1)).limit(1).then((r) => r[0] ?? null),
      db.select().from(lessonProgress).where(eq(lessonProgress.userId, 1)),
      db
        .select()
        .from(activityLog)
        .where(eq(activityLog.userId, 1))
        .orderBy(desc(activityLog.createdAt))
        .limit(30),
    ]);
  } catch {}

  const completedCount = progress.filter((p) => p.status === "completed").length;
  const totalXP = progress.reduce((s, p) => s + p.xpEarned, 0);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 w-full space-y-10">
      <FadeUp>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[10px] font-mono text-[#d4f600] uppercase tracking-widest">
              ~/admin
            </p>
            <h1 className="font-black text-3xl text-[#e0e0e0] font-mono">
              admin<span className="text-[#d4f600]">_</span>panel
            </h1>
          </div>
          <LogoutButton />
        </div>
      </FadeUp>

      {/* Learner snapshot */}
      <FadeUp delay={1}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "total xp", value: (user?.totalXP ?? totalXP).toLocaleString(), accent: true },
            { label: "lessons done", value: completedCount, accent: false },
            { label: "streak", value: `${user?.streak ?? 0}d`, accent: false },
            { label: "courses in vault", value: courses.length, accent: false },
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

      {/* Vault courses */}
      <section className="space-y-4">
        <FadeUp>
          <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest border-b border-[#1a1a1a] pb-3">
            vault courses ({courses.length})
          </p>
        </FadeUp>
        <StaggerContainer className="space-y-2">
          {courses.map((course) => {
            const cp = progress.filter((p) => p.courseSlug === course.slug);
            const done = cp.filter((p) => p.status === "completed").length;
            return (
              <StaggerItem key={course.slug}>
                <div className="flex items-center justify-between border border-[#1a1a1a] rounded-[2px] p-4">
                  <div className="flex items-center gap-3">
                    <span>{course.meta.icon}</span>
                    <div>
                      <p className="font-mono text-sm text-[#e0e0e0]">{course.meta.title}</p>
                      <p className="font-mono text-[10px] text-[#555]">{course.slug}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs text-[#555]">
                      {done}/{course.lessons.length} lessons
                    </p>
                    <p className="font-mono text-[10px] text-[#d4f600]">
                      {course.meta.totalXP} XP max
                    </p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* Activity log */}
      {activity.length > 0 && (
        <section className="space-y-4">
          <FadeUp>
            <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest border-b border-[#1a1a1a] pb-3">
              activity log
            </p>
          </FadeUp>
          <div className="border border-[#1a1a1a] rounded-[2px] overflow-hidden">
            <div className="divide-y divide-[#0f0f0f]">
              {activity.map((e) => (
                <div key={e.id} className="px-4 py-2.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-mono text-[#555] w-24 shrink-0">
                      {formatDate(e.createdAt)}
                    </span>
                    <span
                      className={`text-xs font-mono ${
                        e.type === "lesson_complete" ? "text-[#d4f600]" : "text-[#555]"
                      }`}
                    >
                      {e.type.replace(/_/g, " ")}
                    </span>
                    {e.lessonSlug && (
                      <span className="text-xs font-mono text-[#444]">{e.lessonSlug}</span>
                    )}
                  </div>
                  {(() => {
                    const m = e.metadata;
                    if (m && typeof m === "object" && "xpEarned" in m) {
                      return (
                        <span className="text-[10px] font-mono text-[#d4f600]">
                          +{(m as { xpEarned: number }).xpEarned} XP
                        </span>
                      );
                    }
                  })()}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
