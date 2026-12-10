import type { CourseRecord } from "@/lib/types/course";

/**
 * Format virtual course tuition (`학점 × 10,000원`).
 */
export function formatCoursePrice(credits: number): string {
  return `${(credits * 10_000).toLocaleString("ko-KR")}원`;
}

/**
 * Course summary card modeled after `design_ref2.png`, displaying `교과목명`,
 * `담당교수`, `시간표`, `학점`, `정원`, `성적평가`, and `수강가격` with `자세히`
 * and `장바구니 담기` action buttons.
 */
export function CourseCard({
  course,
  onOpenDetail,
}: {
  readonly course: CourseRecord;
  readonly onOpenDetail?: (course: CourseRecord) => void;
}) {
  const scheduleDisplay =
    course.scheduleTime || course.schedulePeriod || "시간표 없음";

  const infoRows = [
    { label: "담당교수", value: course.professor },
    { label: "시간표", value: scheduleDisplay },
    { label: "학점", value: `${course.credits}학점` },
    { label: "정원", value: `${course.capacity.toLocaleString("ko-KR")}명` },
    { label: "성적평가", value: course.grading || "-" },
  ] as const;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-stone-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-stone-300">
      <div>
        {/* Card header: category label + top-right '자세히' button */}
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-stone-500">
            {course.category}
            {course.area !== course.category ? ` · ${course.area}` : ""}
          </span>
          <button
            type="button"
            onClick={() => onOpenDetail?.(course)}
            className="shrink-0 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 transition-colors hover:bg-stone-50"
          >
            자세히
          </button>
        </div>

        {/* Course title */}
        <h3
          title={course.name}
          className="mt-1.5 line-clamp-1 text-[17px] font-bold tracking-tight text-stone-950"
        >
          {course.name}
        </h3>

        {/* Status badge pill matching reference card */}
        <span className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              course.isForeign ? "bg-emerald-500" : "bg-amber-400"
            }`}
          />
          <span className="truncate">
            {course.isForeign ? "원어강의" : course.teachingMethod}
          </span>
        </span>

        {/* Inner light-stone metadata block */}
        <div className="mt-3.5 rounded-lg bg-stone-50 px-3 py-2.5 text-xs">
          <div className="space-y-1.5">
            {infoRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3"
              >
                <span className="shrink-0 text-stone-500">{row.label}</span>
                <span
                  title={row.value}
                  className="truncate text-right font-medium tabular-nums text-stone-800"
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone-200/80 pt-2">
            <span className="shrink-0 text-stone-500">수강가격</span>
            <span className="truncate text-right font-semibold tabular-nums text-stone-950">
              {formatCoursePrice(course.credits)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom divider & primary CTA */}
      <div className="mt-3.5 border-t border-stone-100 pt-3">
        <button
          type="button"
          className="w-full rounded-md bg-[#1c1917] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800"
        >
          장바구니 담기
        </button>
      </div>
    </article>
  );
}
