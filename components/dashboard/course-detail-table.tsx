"use client";

import { useMemo, useState } from "react";
import type { CourseRecord } from "@/lib/types/course";

const PAGE_SIZE = 12;

/**
 * Searchable, paginated table displaying detailed course records with
 * expandable row metadata.
 */
export function CourseDetailTable({
  courses,
}: {
  courses: readonly CourseRecord[];
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filteredCourses = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return courses;
    return courses.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed) ||
        c.nameEn.toLowerCase().includes(trimmed) ||
        c.code.toLowerCase().includes(trimmed) ||
        c.professor.toLowerCase().includes(trimmed) ||
        c.department.toLowerCase().includes(trimmed) ||
        c.room.toLowerCase().includes(trimmed)
    );
  }, [courses, query]);

  const totalPages = Math.max(Math.ceil(filteredCourses.length / PAGE_SIZE), 1);
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredCourses.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <section className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-stone-900">
            상세 강좌 정보
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            행 클릭 시 영문명, 강의실, 교시 및 성적평가 등 상세 정보를 확인할 수 있습니다.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <input
              type="search"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="과목명, 학수번호, 교수명, 학과 검색"
              aria-label="상세 강좌 검색"
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-800 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
            />
          </div>
          <span className="shrink-0 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium tabular-nums text-stone-600">
            {filteredCourses.length.toLocaleString("ko-KR")}건
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-y border-stone-200 bg-stone-50/80 text-[11px] font-medium text-stone-500">
              <th className="px-3 py-2.5">학수번호</th>
              <th className="px-3 py-2.5">교과목명</th>
              <th className="px-3 py-2.5">이수구분 · 영역</th>
              <th className="px-3 py-2.5">소속대학 · 학과</th>
              <th className="px-3 py-2.5">담당교수</th>
              <th className="px-3 py-2.5 text-right">학점</th>
              <th className="px-3 py-2.5">수업유형</th>
              <th className="px-3 py-2.5 text-right">수강 / 정원</th>
              <th className="px-3 py-2.5 text-center">원어</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {pageItems.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-10 text-center text-sm text-stone-400"
                >
                  조건에 해당하는 강좌가 없습니다.
                </td>
              </tr>
            ) : (
              pageItems.map((course) => {
                const isExpanded = expandedId === course.id;
                const fillPct =
                  course.capacity > 0
                    ? (course.enrolled / course.capacity) * 100
                    : 0;

                return (
                  <CourseTableRow
                    key={course.id}
                    course={course}
                    fillPct={fillPct}
                    isExpanded={isExpanded}
                    onToggle={() =>
                      setExpandedId((prev) =>
                        prev === course.id ? null : course.id
                      )
                    }
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
          <span className="tabular-nums">
            {safePage} / {totalPages} 페이지
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="rounded-md border border-stone-200 px-2.5 py-1 font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              이전
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="rounded-md border border-stone-200 px-2.5 py-1 font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              다음
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function CourseTableRow({
  course,
  fillPct,
  isExpanded,
  onToggle,
}: {
  course: CourseRecord;
  fillPct: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`cursor-pointer transition-colors ${
          isExpanded ? "bg-stone-50" : "hover:bg-stone-50/70"
        }`}
      >
        <td className="px-3 py-2.5 font-mono text-[11px] text-stone-500">
          {course.code}
        </td>
        <td className="max-w-[200px] px-3 py-2.5">
          <div className="truncate font-medium text-stone-900">
            {course.name}
          </div>
          {course.scheduleTime && (
            <div className="truncate text-[11px] text-stone-400">
              {course.scheduleTime}
            </div>
          )}
        </td>
        <td className="px-3 py-2.5">
          <span className="font-medium text-stone-700">{course.category}</span>
          {course.area !== course.category && (
            <span className="text-stone-400"> · {course.area}</span>
          )}
        </td>
        <td className="px-3 py-2.5">
          <div className="text-stone-800">{course.college}</div>
          <div className="text-[11px] text-stone-400">{course.department}</div>
        </td>
        <td className="px-3 py-2.5 text-stone-700">{course.professor}</td>
        <td className="px-3 py-2.5 text-right tabular-nums text-stone-700">
          {course.credits}
        </td>
        <td className="px-3 py-2.5 text-stone-600">{course.teachingMethod}</td>
        <td className="px-3 py-2.5 text-right tabular-nums">
          <span className="font-medium text-stone-900">{course.enrolled}</span>
          <span className="text-stone-400"> / {course.capacity}</span>
          <span className="ml-1 text-[11px] text-stone-500">
            ({fillPct.toFixed(0)}%)
          </span>
        </td>
        <td className="px-3 py-2.5 text-center">
          {course.isForeign ? (
            <span className="inline-flex rounded-full bg-stone-900 px-2 py-0.5 text-[10px] font-medium text-white">
              Y
            </span>
          ) : (
            <span className="text-stone-300">-</span>
          )}
        </td>
      </tr>
      {isExpanded && (
        <tr className="bg-stone-50/90">
          <td colSpan={9} className="px-4 py-3">
            <div className="grid grid-cols-1 gap-2 rounded-lg border border-stone-200/80 bg-white p-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="text-stone-400">영문 교과목명: </span>
                <span className="font-medium text-stone-800">
                  {course.nameEn || "-"}
                </span>
              </div>
              <div>
                <span className="text-stone-400">강의실: </span>
                <span className="text-stone-800">{course.room || "-"}</span>
              </div>
              <div>
                <span className="text-stone-400">시간표(교시): </span>
                <span className="text-stone-800">
                  {course.schedulePeriod || "-"}
                </span>
              </div>
              <div>
                <span className="text-stone-400">시수(이론/실습): </span>
                <span className="tabular-nums text-stone-800">
                  {course.hours}시간 ({course.theory}/{course.practice}) ·{" "}
                  {course.periodType || "-"}
                </span>
              </div>
              <div>
                <span className="text-stone-400">수강 내역: </span>
                <span className="tabular-nums text-stone-800">
                  남 {course.enrolledMale} / 여 {course.enrolledFemale} · 재수강{" "}
                  {course.retake}
                </span>
              </div>
              <div>
                <span className="text-stone-400">대상 학년: </span>
                <span className="text-stone-800">{course.grade}</span>
              </div>
              <div>
                <span className="text-stone-400">성적평가: </span>
                <span className="text-stone-800">{course.grading || "-"}</span>
              </div>
              <div>
                <span className="text-stone-400">수업구분 / 집중이수: </span>
                <span className="text-stone-800">
                  {course.classDivision || "-"} · {course.intensive || "-"}
                </span>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
