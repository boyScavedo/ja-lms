import type { Metadata } from "next";
import Link from "next/link";
import { getCourses } from "@/lib/vault-parser";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/animated-section";

export const metadata: Metadata = {
  title: "Courses",
};

export default function CoursesPage() {
  const courses = getCourses();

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
            {courses.length} course{courses.length !== 1 ? "s" : ""} available in your vault.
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
        <StaggerContainer className="space-y-3">
          {courses.map((course) => (
            <StaggerItem key={course.slug}>
              <Link
                href={`/course/${course.slug}`}
                className="group flex items-center justify-between border border-[#1a1a1a] rounded-[2px] p-5 hover:border-[#d4f600]/30 hover:bg-[#0d0d0d] transition-all gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-2xl flex-shrink-0">{course.meta.icon}</span>
                  <div className="space-y-1 min-w-0">
                    <h2 className="font-mono font-bold text-sm text-[#e0e0e0] group-hover:text-[#d4f600] transition-colors">
                      {course.meta.title}
                    </h2>
                    <p className="text-xs font-mono text-[#555] line-clamp-1">
                      {course.meta.description}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {course.meta.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[2px] border border-[#222] px-1.5 py-0.5 text-[10px] font-mono text-[#444]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0 text-right space-y-1">
                  <p className="text-xs font-mono text-[#555]">
                    {course.lessons.length} lessons
                  </p>
                  <p className="text-xs font-mono text-[#d4f600]">{course.meta.totalXP} XP</p>
                  <span className="text-[10px] font-mono text-[#444] group-hover:text-[#d4f600] transition-colors">
                    open →
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );
}
