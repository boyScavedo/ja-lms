export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse } from "@/lib/vault-parser";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/animated-section";
import CourseProgressClient from "./course-progress-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}): Promise<Metadata> {
  const { courseSlug: slug } = await params;
  const course = getCourse(slug);
  if (!course) return {};
  return { title: course.meta.title };
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 w-full space-y-8">
      {/* Breadcrumb */}
      <FadeUp>
        <div className="flex items-center gap-2 text-[10px] font-mono text-[#555]">
          <Link href="/" className="hover:text-[#d4f600] transition-colors">~/dashboard</Link>
          <span>/</span>
          <span className="text-[#666]">{course.meta.title}</span>
        </div>
      </FadeUp>

      {/* Header */}
      <FadeUp delay={1}>
        <div className="flex items-start gap-5">
          <span className="text-5xl">{course.meta.icon}</span>
          <div className="space-y-2">
            <h1 className="font-mono font-black text-3xl text-[#e0e0e0]">{course.meta.title}</h1>
            <p className="font-mono text-sm text-[#555] max-w-xl">{course.meta.description}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {course.meta.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[2px] border border-[#222] px-2 py-0.5 text-[10px] font-mono text-[#444]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </FadeUp>

      {/* Progress bar — client reads Zustand */}
      <FadeUp delay={2}>
        <CourseProgressClient
          courseSlug={slug}
          totalLessons={course.lessons.length}
          totalXP={course.meta.totalXP}
        />
      </FadeUp>

      {/* Lessons list */}
      <section className="space-y-4">
        <FadeUp delay={3}>
          <div className="border-b border-[#1a1a1a] pb-3">
            <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest">
              lessons · {course.lessons.length} total
            </p>
          </div>
        </FadeUp>

        <StaggerContainer className="space-y-2">
          {course.lessons.map((lesson, i) => (
            <StaggerItem key={lesson.slug}>
              <LessonRow
                courseSlug={slug}
                lesson={lesson}
                index={i}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>
    </div>
  );
}

function LessonRow({
  courseSlug,
  lesson,
  index,
}: {
  courseSlug: string;
  lesson: {
    slug: string;
    frontmatter: {
      title: string;
      description: string;
      xpReward: number;
      prerequisites: string[];
    };
  };
  index: number;
}) {
  return (
    <Link
      href={`/course/${courseSlug}/${lesson.slug}`}
      className="group flex items-center justify-between border border-[#1a1a1a] rounded-[2px] p-4 hover:border-[#d4f600]/30 hover:bg-[#0d0d0d] transition-all gap-4"
    >
      <div className="flex items-center gap-4 min-w-0">
        <span className="flex-shrink-0 w-7 h-7 rounded-[2px] border border-[#1a1a1a] flex items-center justify-center text-[10px] font-mono text-[#555]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="space-y-0.5 min-w-0">
          <h3 className="font-mono font-bold text-sm text-[#e0e0e0] group-hover:text-[#d4f600] transition-colors truncate">
            {lesson.frontmatter.title}
          </h3>
          <p className="text-xs font-mono text-[#555] line-clamp-1">
            {lesson.frontmatter.description}
          </p>
        </div>
      </div>
      <div className="flex-shrink-0 flex items-center gap-4">
        <span className="text-[10px] font-mono text-[#555] hidden sm:block">
          {lesson.frontmatter.xpReward} XP
        </span>
        <span className="text-[#444] group-hover:text-[#d4f600] transition-colors font-mono text-xs">
          →
        </span>
      </div>
    </Link>
  );
}
