"use client";

import { useState } from "react";
import Link from "next/link";
import type { CourseRecord } from "@/lib/types/course";
import { CourseListShell } from "@/components/home/course-list-shell";
import { CourseCard } from "@/components/home/course-card";

const CARDS_PER_PAGE = 24; // 4 columns x 6 rows

type PageToken = number | "ellipsis-left" | "ellipsis-right";

function buildPageTokens(current: number, total: number): PageToken[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const tokens: PageToken[] = [1];
  const windowStart = Math.max(2, current - 2);
  const windowEnd = Math.min(total - 1, current + 2);

  if (windowStart > 2) {
    tokens.push("ellipsis-left");
  }
  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }
  if (windowEnd < total - 1) {
    tokens.push("ellipsis-right");
  }
  tokens.push(total);

  return tokens;
}

/**
 * Paginated 4x6 course card catalog view for a selected `이수구분` / `이수영역`.
 */
export function CourseCatalogView({
  courses,
  category,
  area,
}: {
  readonly courses: readonly CourseRecord[];
  readonly category: string | null;
  readonly area: string | null;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState<CourseRecord | null>(
    null
  );

  const totalPages = Math.max(Math.ceil(courses.length / CARDS_PER_PAGE), 1);
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * CARDS_PER_PAGE;
  const pageCourses = courses.slice(startIndex, startIndex + CARDS_PER_PAGE);
  const pageTokens = buildPageTokens(safePage, totalPages);

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const headingTitle =
    area && category && area !== category
      ? `${category} · ${area}`
      : area ?? category ?? "전체 교과목";

  return (
    <CourseListShell
      activeSelection={{ category, subCategory: area }}
      mainAriaLabel={`${headingTitle} 전체 교과목 목록`}
      selectedCourse={selectedCourse}
      onCloseDetail={() => setSelectedCourse(null)}
    >
      {/* Category/Area Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-stone-200/90 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
          >
            ← 메인으로
          </Link>
          <h1 className="text-base font-bold tracking-tight text-stone-950">
            {headingTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs tabular-nums text-stone-500">
          <span>
            총{" "}
            <strong className="font-semibold text-stone-900">
              {courses.length.toLocaleString("ko-KR")}
            </strong>
            강좌
          </span>
          {courses.length > 0 && (
            <>
              <span className="text-stone-300">·</span>
              <span>
                {startIndex + 1}–
                {Math.min(startIndex + CARDS_PER_PAGE, courses.length)}번째 (
                {safePage} / {totalPages} 페이지)
              </span>
            </>
          )}
        </div>
      </div>

      {/* 4x6 Course Card Grid */}
      {pageCourses.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-stone-200 bg-white text-sm text-stone-400">
          해당 영역의 교과목이 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {pageCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onOpenDetail={setSelectedCourse}
            />
          ))}
        </div>
      )}

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="교과목 페이지 이동"
          className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-stone-200/90 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        >
          <button
            type="button"
            onClick={() => handlePageChange(safePage - 1)}
            disabled={safePage <= 1}
            className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            이전
          </button>

          {pageTokens.map((token) => {
            if (typeof token !== "number") {
              return (
                <span
                  key={token}
                  aria-hidden="true"
                  className="px-1.5 text-xs text-stone-400"
                >
                  …
                </span>
              );
            }

            const isCurrent = token === safePage;
            return (
              <button
                key={token}
                type="button"
                onClick={() => handlePageChange(token)}
                aria-current={isCurrent ? "page" : undefined}
                className={`min-w-[32px] rounded-md border px-2.5 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                  isCurrent
                    ? "border-stone-900 bg-[#1c1917] text-white"
                    : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                }`}
              >
                {token}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => handlePageChange(safePage + 1)}
            disabled={safePage >= totalPages}
            className="rounded-md border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            다음 페이지
          </button>
        </nav>
      )}
    </CourseListShell>
  );
}
