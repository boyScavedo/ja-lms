"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";

interface Course {
  slug: string;
  meta: {
    title: string;
    description: string;
    totalXP: number;
    icon: string;
    tags: string[];
  };
  lessons: unknown[];
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function CourseList({ courses, allTags }: { courses: Course[]; allTags: string[] }) {
  const [query, setQuery] = useState("");
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const debouncedQuery = useDebounce(query, 250);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const matchTag =
        activeTags.length === 0 || activeTags.every((t) => c.meta.tags.includes(t));
      const q = debouncedQuery.toLowerCase();
      const matchQuery =
        !q ||
        c.meta.title.toLowerCase().includes(q) ||
        c.meta.description.toLowerCase().includes(q) ||
        c.meta.tags.some((t) => t.toLowerCase().includes(q));
      return matchTag && matchQuery;
    });
  }, [courses, debouncedQuery, activeTags]);

  function toggleTag(tag: string) {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  return (
    <div className="space-y-6">
      {/* Search + filter — same pattern as portfolio */}
      <div className="border border-[#1a1a1a] rounded-[2px]">
        <div className="px-3 py-1.5 border-b border-[#1a1a1a]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#555]">
            // search & filter
          </span>
        </div>
        <div className="p-3 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[#555] font-mono text-xs">$</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="grep courses..."
              className="flex-1 bg-transparent border-none outline-none text-sm font-mono text-[#e0e0e0] placeholder:text-[#333]"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="text-[#444] hover:text-[#e0e0e0] font-mono text-xs transition-colors"
              >
                x
              </button>
            )}
          </div>
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`rounded-[2px] border px-2 py-0.5 text-[10px] font-mono transition-colors ${
                    activeTags.includes(tag)
                      ? "border-[#d4f600]/50 text-[#d4f600] bg-[#d4f600]/8"
                      : "border-[#2a2a2a] text-[#555] hover:border-[#444] hover:text-[#999]"
                  }`}
                >
                  {tag}
                </button>
              ))}
              {activeTags.length > 0 && (
                <button
                  onClick={() => setActiveTags([])}
                  className="rounded-[2px] border border-[#2a2a2a] text-[#444] px-2 py-0.5 text-[10px] font-mono hover:text-[#999] transition-colors"
                >
                  clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Result count */}
      <div className="font-mono text-xs text-[#444]">
        {filtered.length === courses.length
          ? `${courses.length} course${courses.length !== 1 ? "s" : ""}`
          : `${filtered.length} / ${courses.length} courses`}
      </div>

      {/* Course list */}
      {filtered.length === 0 ? (
        <div className="border border-[#1a1a1a] rounded-[2px] p-12 text-center text-[#444] font-mono text-sm">
          no results found
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((course) => (
            <Link
              key={course.slug}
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
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {course.meta.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-[2px] border px-1.5 py-0.5 text-[10px] font-mono transition-colors ${
                          activeTags.includes(tag)
                            ? "border-[#d4f600]/40 text-[#d4f600]"
                            : "border-[#222] text-[#444]"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex-shrink-0 text-right space-y-1">
                <p className="text-xs font-mono text-[#555]">
                  {course.lessons.length} lesson{course.lessons.length !== 1 ? "s" : ""}
                </p>
                <p className="text-xs font-mono text-[#d4f600]">{course.meta.totalXP} XP</p>
                <span className="text-[10px] font-mono text-[#444] group-hover:text-[#d4f600] transition-colors">
                  open →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
