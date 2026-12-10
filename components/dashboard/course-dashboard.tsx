"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { SelectedCourseMenu } from "@/lib/constants/course-menu";
import type { CourseRecord } from "@/lib/types/course";
import { computeDashboardAnalytics } from "@/lib/analytics/course-stats";
import {
  InteractiveDonutChart,
  InteractiveHorizontalBarChart,
  InteractiveVerticalBarChart,
} from "@/components/dashboard/interactive-charts";
import { CourseDetailTable } from "@/components/dashboard/course-detail-table";

interface CourseDashboardProps {
  readonly allCourses: readonly CourseRecord[];
  readonly menuSelection: SelectedCourseMenu;
  readonly selectedCollege: string | null;
  readonly selectedDepartment: string | null;
  readonly onCollegeChange: (college: string | null) => void;
  readonly onDepartmentChange: (department: string | null) => void;
}

/**
 * Main course analytics dashboard rendered to the right of the navigation sidebar.
 */
export function CourseDashboard({
  allCourses,
  menuSelection,
  selectedCollege,
  selectedDepartment,
  onCollegeChange,
  onDepartmentChange,
}: CourseDashboardProps) {
  // Step 1: filter by left sidebar selection (`이수구분` -> `이수영역`)
  const menuFilteredCourses = useMemo(() => {
    return allCourses.filter((c) => {
      if (menuSelection.category && c.category !== menuSelection.category) {
        return false;
      }
      if (menuSelection.subCategory && c.area !== menuSelection.subCategory) {
        return false;
      }
      return true;
    });
  }, [allCourses, menuSelection]);

  // Available colleges in current menu slice
  const collegeOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of menuFilteredCourses) {
      counts.set(c.college, (counts.get(c.college) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [menuFilteredCourses]);

  // Step 2: filter by selected college (`대학(원)`)
  const collegeFilteredCourses = useMemo(() => {
    if (!selectedCollege) return menuFilteredCourses;
    return menuFilteredCourses.filter((c) => c.college === selectedCollege);
  }, [menuFilteredCourses, selectedCollege]);

  // Available departments in selected college (or current menu slice)
  const departmentOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of collegeFilteredCourses) {
      counts.set(c.department, (counts.get(c.department) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [collegeFilteredCourses]);

  // Step 3: filter by selected department (`학과(부)`)
  const finalCourses = useMemo(() => {
    if (!selectedDepartment) return collegeFilteredCourses;
    return collegeFilteredCourses.filter(
      (c) => c.department === selectedDepartment
    );
  }, [collegeFilteredCourses, selectedDepartment]);

  const analytics = useMemo(
    () => computeDashboardAnalytics(finalCourses),
    [finalCourses]
  );

  // Condense teaching methods to top 8 + "기타" so horizontal bars stay legible
  const teachingMethodItems = useMemo(() => {
    const top = analytics.teachingMethods.slice(0, 8);
    const rest = analytics.teachingMethods.slice(8);
    const combined = [...top];
    if (rest.length > 0) {
      const restCount = rest.reduce((s, r) => s + r.count, 0);
      const restPct = rest.reduce((s, r) => s + r.percentage, 0);
      const restEnrolled = rest.reduce((s, r) => s + r.enrolled, 0);
      combined.push({
        label: `기타 (${rest.length}개 유형)`,
        count: restCount,
        percentage: restPct,
        enrolled: restEnrolled,
      });
    }
    return combined.map((item) => ({
      key: item.label,
      label: item.label,
      value: item.count,
      valueText: `${item.count.toLocaleString("ko-KR")}강좌 (${item.percentage.toFixed(1)}%)`,
      tooltipLines: [
        { label: "강좌 수", value: `${item.count.toLocaleString("ko-KR")}강좌` },
        { label: "비율", value: `${item.percentage.toFixed(1)}%` },
        {
          label: "총 수강인원",
          value: `${item.enrolled.toLocaleString("ko-KR")}명`,
        },
      ],
    }));
  }, [analytics.teachingMethods]);

  const creditItems = useMemo(
    () =>
      analytics.credits.map((item) => ({
        key: item.label,
        label: item.label,
        value: item.count,
        percentage: item.percentage,
        valueText: `${item.count.toLocaleString("ko-KR")}강좌`,
        tooltipLines: [
          {
            label: "강좌 수",
            value: `${item.count.toLocaleString("ko-KR")}강좌`,
          },
          { label: "구성 비율", value: `${item.percentage.toFixed(1)}%` },
          {
            label: "총 수강인원",
            value: `${item.enrolled.toLocaleString("ko-KR")}명`,
          },
        ],
      })),
    [analytics.credits]
  );

  const professorItems = useMemo(
    () =>
      analytics.professorsTop8.map((prof, idx) => ({
        key: `${prof.name}-${idx}`,
        label: `${idx + 1}. ${prof.name}`,
        subLabel: prof.affiliation,
        value: prof.count,
        valueText: `${prof.count}강좌`,
        tooltipLines: [
          { label: "소속", value: prof.affiliation || "-" },
          { label: "담당 강좌 수", value: `${prof.count}강좌` },
          {
            label: "총 수강인원",
            value: `${prof.totalEnrolled.toLocaleString("ko-KR")}명`,
          },
          { label: "평균 수강률", value: `${prof.avgFillRate.toFixed(1)}%` },
        ],
      })),
    [analytics.professorsTop8]
  );

  const weekdayItems = useMemo(
    () =>
      analytics.weekdays.map((d) => ({
        key: d.label,
        label: d.label,
        shortLabel: d.label.replace("요일", ""),
        value: d.count,
        tooltipLines: [
          { label: "수업 강좌 수", value: `${d.count.toLocaleString("ko-KR")}강좌` },
          { label: "시간표 편성 비중", value: `${d.percentage.toFixed(1)}%` },
          {
            label: "누적 수강인원",
            value: `${d.enrolled.toLocaleString("ko-KR")}명`,
          },
        ],
      })),
    [analytics.weekdays]
  );

  const hourlyItems = useMemo(
    () =>
      analytics.hourly.map((h) => ({
        key: h.label,
        label: `${h.label.replace("시", "")}:00 ~ ${h.label.replace("시", "")}:59`,
        shortLabel: h.label.replace("시", ""),
        value: h.count,
        tooltipLines: [
          { label: "시작 강좌 수", value: `${h.count.toLocaleString("ko-KR")}강좌` },
          { label: "시간표 편성 비중", value: `${h.percentage.toFixed(1)}%` },
          {
            label: "누적 수강인원",
            value: `${h.enrolled.toLocaleString("ko-KR")}명`,
          },
        ],
      })),
    [analytics.hourly]
  );

  const menuTitle = menuSelection.subCategory
    ? `${menuSelection.category} · ${menuSelection.subCategory}`
    : menuSelection.category ?? "전체 교과목";

  const { kpis } = analytics;

  return (
    <main
      aria-label="교과목 분석 대시보드"
      className="min-w-0 flex-1 rounded-2xl border border-stone-200/80 bg-[#f7f7f6] p-4 sm:p-6"
    >
      <div className="mx-auto max-w-[1360px] space-y-5">
        {/* Top Breadcrumb Bar (Step-by-step College -> Department) */}
        <header className="flex flex-col gap-3 rounded-xl border border-stone-200/90 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="소속대학 및 학과 단계별 경로" className="min-w-0">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px]">
              <li>
                <button
                  type="button"
                  onClick={() => onCollegeChange(null)}
                  className={`rounded-md px-2 py-1 transition-colors ${
                    !selectedCollege
                      ? "bg-stone-900 font-medium text-white"
                      : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                  }`}
                >
                  {menuTitle}
                </button>
              </li>

              <BreadcrumbChevron />

              <li className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onDepartmentChange(null)}
                  disabled={!selectedCollege}
                  className={`rounded-md px-2 py-1 transition-colors ${
                    selectedCollege && !selectedDepartment
                      ? "bg-stone-900 font-medium text-white"
                      : selectedCollege
                        ? "font-medium text-stone-700 hover:bg-stone-100"
                        : "cursor-default text-stone-400"
                  }`}
                >
                  {selectedCollege ?? "소속대학 전체"}
                </button>
              </li>

              {selectedCollege && (
                <>
                  <BreadcrumbChevron />
                  <li>
                    <span
                      className={`inline-flex rounded-md px-2 py-1 ${
                        selectedDepartment
                          ? "bg-stone-900 font-medium text-white"
                          : "text-stone-400"
                      }`}
                    >
                      {selectedDepartment ?? "학과(부) 전체"}
                    </span>
                  </li>
                </>
              )}
            </ol>
          </nav>

          {/* Interactive Step Selectors for College & Department */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="소속대학 선택"
              value={selectedCollege ?? ""}
              onChange={(e) => onCollegeChange(e.target.value || null)}
              className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:border-stone-400 focus:bg-white focus:outline-none"
            >
              <option value="">
                1단계: 소속대학 전체 ({collegeOptions.length})
              </option>
              {collegeOptions.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name} ({col.count})
                </option>
              ))}
            </select>

            <select
              aria-label="학과 선택"
              value={selectedDepartment ?? ""}
              disabled={!selectedCollege}
              onChange={(e) => onDepartmentChange(e.target.value || null)}
              className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:border-stone-400 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">
                {selectedCollege
                  ? `2단계: 학과(부) 전체 (${departmentOptions.length})`
                  : "2단계: 소속대학 먼저 선택"}
              </option>
              {departmentOptions.map((dept) => (
                <option key={dept.name} value={dept.name}>
                  {dept.name} ({dept.count})
                </option>
              ))}
            </select>

            {(selectedCollege || selectedDepartment) && (
              <button
                type="button"
                onClick={() => onCollegeChange(null)}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100"
              >
                단계 초기화
              </button>
            )}

            <Link
              href="/"
              className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
            >
              교과목 메인
            </Link>
          </div>
        </header>

        {/* KPI Cards: 총 강좌 수, 총 수강인원, 평균 수강률, 원어 강의 비율 */}
        <section
          aria-label="핵심 지표"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <KpiCard
            label="총 강좌 수"
            value={`${kpis.totalCourses.toLocaleString("ko-KR")}`}
            unit="강좌"
            badge={`${finalCourses[0]?.semester ?? "2026년 2학기"}`}
            details={[
              {
                label: "개설 대학(원)",
                value: `${kpis.uniqueCollegeCount}개`,
              },
              {
                label: "개설 학과(부)",
                value: `${kpis.uniqueDepartmentCount}개`,
              },
            ]}
          />
          <KpiCard
            label="총 수강인원"
            value={`${kpis.totalEnrolled.toLocaleString("ko-KR")}`}
            unit="명"
            badge={`재수강 ${kpis.retakeCount.toLocaleString("ko-KR")}명`}
            details={[
              {
                label: "남학생",
                value: `${kpis.maleCount.toLocaleString("ko-KR")}명`,
              },
              {
                label: "여학생",
                value: `${kpis.femaleCount.toLocaleString("ko-KR")}명`,
              },
            ]}
          />
          <KpiCard
            label="평균 수강률"
            value={`${kpis.avgFillRate.toFixed(1)}`}
            unit="%"
            badge={`정원 대비 ${kpis.aggregateFillRate.toFixed(1)}%`}
            details={[
              {
                label: "총 수강 정원",
                value: `${kpis.totalCapacity.toLocaleString("ko-KR")}명`,
              },
              {
                label: "강좌당 평균 수강",
                value: `${
                  kpis.totalCourses > 0
                    ? (kpis.totalEnrolled / kpis.totalCourses).toFixed(1)
                    : "0.0"
                }명`,
              },
            ]}
          />
          <KpiCard
            label="원어 강의 비율"
            value={`${kpis.foreignRate.toFixed(1)}`}
            unit="%"
            badge={`원어 ${kpis.foreignCount.toLocaleString("ko-KR")}강좌`}
            details={[
              {
                label: "원어 강의 (Y)",
                value: `${kpis.foreignCount.toLocaleString("ko-KR")}강좌`,
              },
              {
                label: "일반 강의 (N)",
                value: `${(
                  kpis.totalCourses - kpis.foreignCount
                ).toLocaleString("ko-KR")}강좌`,
              },
            ]}
          />
        </section>

        {/* Distribution Charts: 수업방법 유형 분포 & 학점 구성 비율 */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] xl:col-span-7">
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  수업방법 유형 분포
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  막대 위에 마우스를 올리면 강좌 수, 비율, 총 수강인원을 확인할 수 있습니다.
                </p>
              </div>
              <span className="shrink-0 text-xs tabular-nums text-stone-400">
                총 {analytics.teachingMethods.length}개 유형
              </span>
            </div>
            <InteractiveHorizontalBarChart items={teachingMethodItems} />
          </div>

          <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] xl:col-span-5">
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  학점 구성 비율
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  그래프 조각이나 범례에 마우스를 올려 상세 수치를 확인하세요.
                </p>
              </div>
            </div>
            <InteractiveDonutChart
              items={creditItems}
              centerLabel="전체 강좌"
              centerValue={`${kpis.totalCourses.toLocaleString("ko-KR")}건`}
            />
          </div>
        </section>

        {/* Professor Top 8, Weekday, Hourly Charts */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-4">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-stone-900">
                담당 교수별 강좌수 (TOP 8)
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                교수별 강좌 수 및 평균 수강률(마우스 오버)
              </p>
            </div>
            <InteractiveHorizontalBarChart items={professorItems} />
          </div>

          <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-4">
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  요일별 수업 강좌 수
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  시간표 편성 강좌({analytics.scheduledCourseCount.toLocaleString("ko-KR")}건) 기준
                </p>
              </div>
            </div>
            <InteractiveVerticalBarChart items={weekdayItems} />
          </div>

          <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-4">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-stone-900">
                수업 시간별 강좌 수
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                시작 시간대(시) 기준 분포 및 마우스 오버 상세 수치
              </p>
            </div>
            <InteractiveVerticalBarChart items={hourlyItems} />
          </div>
        </section>

        {/* College Summary Table: 대학별 강좌 분석 요약 */}
        <section className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                대학별 강좌 분석 요약
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                대학을 클릭하면 상단 브레드크럼 필터가 해당 대학으로 전환됩니다.
              </p>
            </div>
            <span className="text-xs tabular-nums text-stone-400">
              {analytics.collegeSummaries.length}개 대학(원)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-stone-200 bg-stone-50/80 text-[11px] font-medium text-stone-500">
                  <th className="px-3 py-2.5">소속대학(원)</th>
                  <th className="px-3 py-2.5 text-right">학과 수</th>
                  <th className="px-3 py-2.5 text-right">강좌 수 (비중)</th>
                  <th className="px-3 py-2.5 text-right">총 수강인원 / 정원</th>
                  <th className="px-3 py-2.5 text-right">평균 수강률</th>
                  <th className="px-3 py-2.5 text-right">원어강의</th>
                  <th className="px-3 py-2.5">주요 수업유형</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {analytics.collegeSummaries.map((col) => {
                  const isActiveCollege = selectedCollege === col.college;
                  return (
                    <tr
                      key={col.college}
                      onClick={() =>
                        onCollegeChange(isActiveCollege ? null : col.college)
                      }
                      className={`cursor-pointer transition-colors ${
                        isActiveCollege
                          ? "bg-stone-100/90 font-medium"
                          : "hover:bg-stone-50/80"
                      }`}
                    >
                      <td className="px-3 py-2.5 font-medium text-stone-900">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isActiveCollege ? "bg-stone-900" : "bg-stone-300"
                            }`}
                          />
                          {col.college}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-stone-600">
                        {col.departmentCount}개
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        <span className="font-medium text-stone-900">
                          {col.courseCount.toLocaleString("ko-KR")}강좌
                        </span>{" "}
                        <span className="text-stone-400">
                          ({col.percentage.toFixed(1)}%)
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-stone-700">
                        {col.totalEnrolled.toLocaleString("ko-KR")} /{" "}
                        <span className="text-stone-400">
                          {col.totalCapacity.toLocaleString("ko-KR")}명
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums font-medium text-stone-800">
                        {col.avgFillRate.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-stone-600">
                        {col.foreignCount.toLocaleString("ko-KR")}건 (
                        {col.foreignRate.toFixed(1)}%)
                      </td>
                      <td className="px-3 py-2.5 text-stone-600">
                        {col.topMethod}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Detailed Course Table: 상세 강좌 정보 */}
        <CourseDetailTable courses={finalCourses} />
      </div>
    </main>
  );
}

function BreadcrumbChevron() {
  return (
    <li aria-hidden="true" className="text-stone-300">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
        <path
          d="M6 4L10 8L6 12"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </li>
  );
}

function KpiCard({
  label,
  value,
  unit,
  badge,
  details,
}: {
  label: string;
  value: string;
  unit: string;
  badge: string;
  details: readonly { label: string; value: string }[];
}) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-stone-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-500">{label}</span>
          <span className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-600">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {badge}
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-2xl font-semibold tracking-tight tabular-nums text-stone-950 sm:text-[28px]">
            {value}
          </span>
          <span className="text-sm font-medium text-stone-500">{unit}</span>
        </div>
      </div>

      <div className="mt-4 space-y-1.5 rounded-lg bg-stone-50 px-3 py-2.5 text-xs">
        {details.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2">
            <span className="text-stone-500">{row.label}</span>
            <span className="font-medium tabular-nums text-stone-800">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
