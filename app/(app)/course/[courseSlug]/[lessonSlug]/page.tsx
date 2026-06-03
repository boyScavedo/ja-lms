export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, getLesson } from "@/lib/vault-parser";
import { renderMarkdown } from "@/lib/markdown";
import { FadeUp } from "@/components/animated-section";
import LessonPlayerClient from "./lesson-player-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}): Promise<Metadata> {
  const { courseSlug, lessonSlug } = await params;
  const lesson = getLesson(courseSlug, lessonSlug);
  if (!lesson) return {};
  return { title: lesson.frontmatter.title };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  const { courseSlug, lessonSlug } = await params;

  const course = getCourse(courseSlug);
  const lesson = getLesson(courseSlug, lessonSlug);
  if (!course || !lesson) notFound();

  const html = await renderMarkdown(lesson.content);

  // Find next lesson
  const idx = course.lessons.findIndex((l) => l.slug === lessonSlug);
  const nextLesson = idx >= 0 && idx < course.lessons.length - 1
    ? course.lessons[idx + 1]
    : null;
  const prevLesson = idx > 0 ? course.lessons[idx - 1] : null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 w-full space-y-8">
      {/* Breadcrumb */}
      <FadeUp>
        <div className="flex items-center gap-2 text-[10px] font-mono text-[#555] flex-wrap">
          <Link href="/" className="hover:text-[#d4f600] transition-colors">~/dashboard</Link>
          <span>/</span>
          <Link href={`/course/${courseSlug}`} className="hover:text-[#d4f600] transition-colors">
            {course.meta.title}
          </Link>
          <span>/</span>
          <span className="text-[#666]">{lesson.frontmatter.title}</span>
        </div>
      </FadeUp>

      {/* Lesson header */}
      <FadeUp delay={1}>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-[#555]">
              lesson {String(lesson.frontmatter.order).padStart(2, "0")}
            </span>
            <span className="text-[#2a2a2a]">·</span>
            <span className="text-[10px] font-mono text-[#d4f600]">
              {lesson.frontmatter.xpReward} XP base
            </span>
          </div>
          <h1 className="font-mono font-black text-3xl text-[#e0e0e0]">
            {lesson.frontmatter.title}
          </h1>
          <p className="font-mono text-sm text-[#555]">{lesson.frontmatter.description}</p>
        </div>
      </FadeUp>

      {/* Markdown content */}
      <FadeUp delay={2}>
        <div className="border border-[#1a1a1a] rounded-[2px] overflow-hidden">
          <div className="px-4 py-2 border-b border-[#1a1a1a] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#333]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#d4f600]/40" />
            <span className="text-[10px] font-mono text-[#555] ml-1">lesson.md</span>
          </div>
          <div
            className="p-6 md:p-8 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </FadeUp>

      {/* Quiz + Check — client component */}
      <LessonPlayerClient
        courseSlug={courseSlug}
        lessonSlug={lessonSlug}
        xpBase={lesson.frontmatter.xpReward}
        expectedOutput={lesson.frontmatter.expectedOutput}
        prerequisites={lesson.frontmatter.prerequisites}
        quiz={lesson.frontmatter.quiz}
        nextLessonSlug={nextLesson?.slug ?? null}
      />

      {/* Navigation */}
      <FadeUp>
        <div className="flex items-center justify-between pt-4 border-t border-[#1a1a1a]">
          {prevLesson ? (
            <Link
              href={`/course/${courseSlug}/${prevLesson.slug}`}
              className="flex items-center gap-2 text-xs font-mono text-[#555] hover:text-[#d4f600] transition-colors"
            >
              ← {prevLesson.frontmatter.title}
            </Link>
          ) : (
            <Link
              href={`/course/${courseSlug}`}
              className="text-xs font-mono text-[#555] hover:text-[#d4f600] transition-colors"
            >
              ← course overview
            </Link>
          )}
          {nextLesson && (
            <Link
              href={`/course/${courseSlug}/${nextLesson.slug}`}
              className="flex items-center gap-2 text-xs font-mono text-[#555] hover:text-[#d4f600] transition-colors"
            >
              {nextLesson.frontmatter.title} →
            </Link>
          )}
        </div>
      </FadeUp>
    </div>
  );
}
