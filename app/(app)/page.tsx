export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { getCourses } from "@/lib/vault-parser";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/animated-section";
import DashboardClient from "./dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard — JA.learn",
};

export default async function DashboardPage() {
  const courses = getCourses();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <FadeUp className="mx-auto max-w-6xl px-6 py-14 w-full">
        <div className="space-y-2">
          <p className="text-[10px] font-mono text-[#d4f600] uppercase tracking-widest">
            ~/dashboard
          </p>
          <h1 className="font-black text-4xl md:text-5xl text-[#e0e0e0] font-mono leading-tight">
            learning<span className="text-[#d4f600]">_</span>os
          </h1>
          <p className="font-mono text-sm text-[#555] max-w-md">
            Track your progress. Earn XP. Build real skills one lesson at a time.
          </p>
        </div>
      </FadeUp>

      {/* Stats bar — reads from Zustand (client) */}
      <FadeUp delay={1} className="mx-auto max-w-6xl px-6 pb-8 w-full">
        <DashboardClient />
      </FadeUp>

      {/* Courses grid */}
      <section className="mx-auto max-w-6xl px-6 pb-20 w-full space-y-6">
        <FadeUp>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono text-[#d4f600] uppercase tracking-widest mb-0.5">
                ~/courses
              </p>
              <h2 className="font-mono font-black text-2xl text-[#e0e0e0]">
                available courses
              </h2>
            </div>
            <Link
              href="/courses"
              className="text-xs font-mono text-[#555] hover:text-[#d4f600] transition-colors hidden sm:block"
            >
              all courses →
            </Link>
          </div>
        </FadeUp>

        {courses.length === 0 ? (
          <FadeUp>
            <div className="border border-[#1a1a1a] rounded-[2px] p-16 text-center space-y-3">
              <p className="font-mono text-[#333] text-xs">no courses in vault yet</p>
              <p className="font-mono text-[#444] text-[10px]">
                run{" "}
                <code className="text-[#d4f600]">/create-course &lt;topic&gt;</code> to generate one
              </p>
            </div>
          </FadeUp>
        ) : (
          <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <StaggerItem key={course.slug}>
                <CourseCard course={course} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </section>
    </div>
  );
}

function CourseCard({
  course,
}: {
  course: {
    slug: string;
    meta: { title: string; description: string; totalXP: number; icon: string; tags: string[] };
    lessons: unknown[];
  };
}) {
  return (
    <Link
      href={`/course/${course.slug}`}
      className="group border border-[#1a1a1a] rounded-[2px] overflow-hidden hover:border-[#d4f600]/30 transition-all flex flex-col"
    >
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-start justify-between gap-3">
          <span className="text-2xl">{course.meta.icon}</span>
          <span className="text-[10px] font-mono text-[#555] whitespace-nowrap">
            {course.lessons.length} lesson{course.lessons.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="font-mono font-bold text-sm text-[#e0e0e0] group-hover:text-[#d4f600] transition-colors">
            {course.meta.title}
          </h3>
          <p className="text-xs font-mono text-[#555] line-clamp-2">{course.meta.description}</p>
        </div>

        <div className="flex flex-wrap gap-1">
          {course.meta.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-[2px] border border-[#222] px-1.5 py-0.5 text-[10px] font-mono text-[#444]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-3 border-t border-[#1a1a1a] flex items-center justify-between">
          <span className="text-[10px] font-mono text-[#555]">
            up to{" "}
            <span className="text-[#d4f600]">{course.meta.totalXP} XP</span>
          </span>
          <span className="text-[10px] font-mono text-[#444] group-hover:text-[#d4f600] transition-colors">
            start →
          </span>
        </div>
      </div>
    </Link>
  );
}
