"use client";

import { useEffect } from "react";
import type { CourseRecord } from "@/lib/types/course";
import { formatCoursePrice } from "@/components/home/course-card";

/**
 * Popup modal displaying all `courses1` fields from `이수구분` to `원어강의`.
 */
export function CourseDetailModal({
  course,
  onClose,
}: {
  readonly course: CourseRecord | null;
  readonly onClose: () => void;
}) {
  useEffect(() => {
    if (!course) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [course, onClose]);

  if (!course) return null;

  const fields = [
    { label: "이수구분", value: course.category || "-" },
    { label: "이수영역", value: course.area || "-" },
    { label: "학수번호", value: course.code || "-" },
    { label: "교과목명", value: course.name || "-" },
    { label: "교과목명(영문)", value: course.nameEn || "-" },
    { label: "담당교수", value: course.professor || "-" },
    { label: "소속", value: course.affiliation || "-" },
    { label: "강의실", value: course.room || "-" },
    { label: "시간표(교시)", value: course.schedulePeriod || "-" },
    { label: "시간표(시간)", value: course.scheduleTime || "-" },
    { label: "교시유형", value: course.periodType || "-" },
    { label: "학점", value: `${course.credits}` },
    { label: "시수", value: `${course.hours}` },
    { label: "이론", value: `${course.theory}` },
    { label: "실습", value: `${course.practice}` },
    { label: "정원", value: `${course.capacity}` },
    { label: "수강", value: `${course.enrolled}` },
    { label: "수강(남)", value: `${course.enrolledMale}` },
    { label: "수강(여)", value: `${course.enrolledFemale}` },
    { label: "재수강", value: `${course.retake}` },
    { label: "수업구분", value: course.classDivision || "-" },
    { label: "수업유형", value: course.teachingMethod || "-" },
    { label: "집중이수제", value: course.intensive || "-" },
    { label: "성적평가", value: course.grading || "-" },
    { label: "원어강의", value: course.isForeign ? "Y" : "N" },
  ] as const;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-detail-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
    >
      <div className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-200/80 px-5 py-4">
          <div className="min-w-0">
            <div className="text-xs font-medium text-stone-500">
              {course.category}
              {course.area !== course.category ? ` · ${course.area}` : ""} ·{" "}
              {course.code}
            </div>
            <h2
              id="course-detail-modal-title"
              className="mt-1 truncate text-lg font-bold tracking-tight text-stone-950"
            >
              {course.name}
            </h2>
            {course.nameEn && (
              <p className="mt-0.5 truncate text-xs text-stone-500">
                {course.nameEn}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="상세 정보 닫기"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M4 4L12 12M12 4L4 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Body: all 25 fields from 이수구분 to 원어강의 */}
        <div className="flex-1 overflow-y-auto bg-[#f7f7f6] p-5">
          <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((field) => (
              <div
                key={field.label}
                className="rounded-lg border border-stone-200/80 bg-white px-3.5 py-2.5"
              >
                <dt className="text-[11px] font-medium text-stone-400">
                  {field.label}
                </dt>
                <dd className="mt-0.5 break-words text-xs font-medium tabular-nums text-stone-900">
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 bg-white px-5 py-3.5">
          <div className="text-xs text-stone-500">
            수강가격{" "}
            <span className="ml-1 text-sm font-bold tabular-nums text-stone-950">
              {formatCoursePrice(course.credits)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50"
            >
              닫기
            </button>
            <button
              type="button"
              className="rounded-md bg-[#1c1917] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800"
            >
              장바구니 담기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
