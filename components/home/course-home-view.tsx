"use client";

import { useState } from "react";
import Link from "next/link";
import type { CourseRecord } from "@/lib/types/course";
import { CourseListShell } from "@/components/home/course-list-shell";
import { CourseCard } from "@/components/home/course-card";

export interface CourseSectionGroup {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly href: string;
  readonly courses: readonly CourseRecord[];
}

/**
 * Main home layout rendering 4x2 random course card sections with '+'
 * all-courses links inside the shared course list shell.
 */
export function CourseHomeView({
  sections,
}: {
  readonly sections: readonly CourseSectionGroup[];
}) {
  const [selectedCourse, setSelectedCourse] = useState<CourseRecord | null>(
    null
  );

  return (
    <CourseListShell
      mainAriaLabel="교과목 추천 목록"
      selectedCourse={selectedCourse}
      onCloseDetail={() => setSelectedCourse(null)}
    >
      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`section-${section.id}`}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2
                id={`section-${section.id}`}
                className="text-base font-semibold tracking-tight text-stone-900"
              >
                {section.title}
              </h2>
              <Link
                href={section.href}
                title={`${section.title} 전체 보기`}
                aria-label={`${section.title} 전체 교과목 보기`}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-stone-200 bg-white text-sm font-semibold leading-none text-stone-700 transition-colors hover:border-stone-900 hover:bg-stone-900 hover:text-white"
              >
                +
              </Link>
              <span className="hidden text-xs text-stone-500 sm:inline">
                {section.subtitle}
              </span>
            </div>
            <span className="text-xs tabular-nums text-stone-400">
              {section.courses.length}강좌
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {section.courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onOpenDetail={setSelectedCourse}
              />
            ))}
          </div>
        </section>
      ))}
    </CourseListShell>
  );
}
