export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getCourses } from "@/lib/vault-parser";
import { FadeUp } from "@/components/animated-section";
import CourseList from "@/components/course-list";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  const courses = getCourses();

  // Collect all unique tags across all courses
  const allTags = Array.from(
    new Set(courses.flatMap((c) => c.meta.tags))
  ).sort();

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 w-full space-y-10">
      <FadeUp>
        <div className="space-y-2">
          <p className="text-[10px] font-mono text-[#d4f600] uppercase tracking-widest">
            ~/courses
          </p>
          <h1 className="font-black text-4xl text-[#e0e0e0] font-mono">
            all<span className="text-[#d4f600]">_</span>courses
          </h1>
          <p className="font-mono text-sm text-[#555]">
            {courses.length} course{courses.length !== 1 ? "s" : ""} in vault
          </p>
        </div>
      </FadeUp>

      {courses.length === 0 ? (
        <FadeUp>
          <div className="border border-[#1a1a1a] rounded-[2px] p-16 text-center space-y-3">
            <p className="font-mono text-[#333] text-sm">vault is empty</p>
            <p className="font-mono text-[#444] text-xs">
              use <code className="text-[#d4f600]">/create-course &lt;topic&gt;</code> to generate a course
            </p>
          </div>
        </FadeUp>
      ) : (
        <FadeUp delay={1}>
          <CourseList courses={courses} allTags={allTags} />
        </FadeUp>
      )}
    </div>
  );
}
