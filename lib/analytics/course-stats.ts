import type { CourseRecord } from "@/lib/types/course";

export interface DashboardKpis {
  readonly totalCourses: number;
  readonly totalEnrolled: number;
  readonly totalCapacity: number;
  readonly avgFillRate: number;
  readonly aggregateFillRate: number;
  readonly foreignCount: number;
  readonly foreignRate: number;
  readonly maleCount: number;
  readonly femaleCount: number;
  readonly retakeCount: number;
  readonly uniqueCollegeCount: number;
  readonly uniqueDepartmentCount: number;
}

export interface DistributionDatum {
  readonly label: string;
  readonly count: number;
  readonly percentage: number;
  readonly enrolled: number;
}

export interface ProfessorDatum {
  readonly name: string;
  readonly affiliation: string;
  readonly count: number;
  readonly totalEnrolled: number;
  readonly avgFillRate: number;
}

export interface CollegeSummaryDatum {
  readonly college: string;
  readonly departmentCount: number;
  readonly courseCount: number;
  readonly percentage: number;
  readonly totalEnrolled: number;
  readonly totalCapacity: number;
  readonly avgFillRate: number;
  readonly foreignCount: number;
  readonly foreignRate: number;
  readonly topMethod: string;
}

export interface DashboardAnalytics {
  readonly kpis: DashboardKpis;
  readonly teachingMethods: readonly DistributionDatum[];
  readonly credits: readonly DistributionDatum[];
  readonly professorsTop8: readonly ProfessorDatum[];
  readonly weekdays: readonly DistributionDatum[];
  readonly hourly: readonly DistributionDatum[];
  readonly scheduledCourseCount: number;
  readonly collegeSummaries: readonly CollegeSummaryDatum[];
}

const ORDERED_WEEKDAYS = ["월", "화", "수", "목", "금", "토"] as const;

/**
 * Compute all KPI metrics, chart distributions, and college summaries
 * for a filtered list of courses.
 */
export function computeDashboardAnalytics(
  courses: readonly CourseRecord[]
): DashboardAnalytics {
  const totalCourses = courses.length;
  let totalEnrolled = 0;
  let totalCapacity = 0;
  let fillRateSum = 0;
  let fillRateCount = 0;
  let foreignCount = 0;
  let maleCount = 0;
  let femaleCount = 0;
  let retakeCount = 0;
  let scheduledCourseCount = 0;

  const collegeSet = new Set<string>();
  const departmentSet = new Set<string>();

  const methodMap = new Map<string, { count: number; enrolled: number }>();
  const creditMap = new Map<number, { count: number; enrolled: number }>();
  const profMap = new Map<
    string,
    {
      affiliation: string;
      count: number;
      enrolled: number;
      fillSum: number;
      fillCount: number;
    }
  >();
  const weekdayMap = new Map<string, { count: number; enrolled: number }>();
  const hourMap = new Map<string, { count: number; enrolled: number }>();
  const collegeMap = new Map<
    string,
    {
      departments: Set<string>;
      courseCount: number;
      enrolled: number;
      capacity: number;
      fillSum: number;
      fillCount: number;
      foreignCount: number;
      methodCounts: Map<string, number>;
    }
  >();

  for (const day of ORDERED_WEEKDAYS) {
    weekdayMap.set(day, { count: 0, enrolled: 0 });
  }

  for (const c of courses) {
    totalEnrolled += c.enrolled;
    totalCapacity += c.capacity;
    maleCount += c.enrolledMale;
    femaleCount += c.enrolledFemale;
    retakeCount += c.retake;
    if (c.isForeign) foreignCount += 1;
    if (c.days.length > 0) scheduledCourseCount += 1;

    const courseFillRate = c.capacity > 0 ? (c.enrolled / c.capacity) * 100 : 0;
    if (c.capacity > 0) {
      fillRateSum += courseFillRate;
      fillRateCount += 1;
    }

    collegeSet.add(c.college);
    departmentSet.add(c.department);

    // Teaching method
    const prevMethod = methodMap.get(c.teachingMethod) ?? {
      count: 0,
      enrolled: 0,
    };
    prevMethod.count += 1;
    prevMethod.enrolled += c.enrolled;
    methodMap.set(c.teachingMethod, prevMethod);

    // Credits
    const prevCredit = creditMap.get(c.credits) ?? { count: 0, enrolled: 0 };
    prevCredit.count += 1;
    prevCredit.enrolled += c.enrolled;
    creditMap.set(c.credits, prevCredit);

    // Professor
    const prevProf = profMap.get(c.professor) ?? {
      affiliation: c.affiliation || c.department,
      count: 0,
      enrolled: 0,
      fillSum: 0,
      fillCount: 0,
    };
    prevProf.count += 1;
    prevProf.enrolled += c.enrolled;
    if (c.capacity > 0) {
      prevProf.fillSum += courseFillRate;
      prevProf.fillCount += 1;
    }
    profMap.set(c.professor, prevProf);

    // Weekdays
    for (const day of c.days) {
      const prevDay = weekdayMap.get(day);
      if (prevDay) {
        prevDay.count += 1;
        prevDay.enrolled += c.enrolled;
      }
    }

    // Start hours
    for (const hour of c.startHours) {
      const prevHour = hourMap.get(hour) ?? { count: 0, enrolled: 0 };
      prevHour.count += 1;
      prevHour.enrolled += c.enrolled;
      hourMap.set(hour, prevHour);
    }

    // College summary
    let colEntry = collegeMap.get(c.college);
    if (!colEntry) {
      colEntry = {
        departments: new Set<string>(),
        courseCount: 0,
        enrolled: 0,
        capacity: 0,
        fillSum: 0,
        fillCount: 0,
        foreignCount: 0,
        methodCounts: new Map<string, number>(),
      };
      collegeMap.set(c.college, colEntry);
    }
    colEntry.departments.add(c.department);
    colEntry.courseCount += 1;
    colEntry.enrolled += c.enrolled;
    colEntry.capacity += c.capacity;
    if (c.capacity > 0) {
      colEntry.fillSum += courseFillRate;
      colEntry.fillCount += 1;
    }
    if (c.isForeign) colEntry.foreignCount += 1;
    colEntry.methodCounts.set(
      c.teachingMethod,
      (colEntry.methodCounts.get(c.teachingMethod) ?? 0) + 1
    );
  }

  const pct = (part: number, whole: number) =>
    whole > 0 ? (part / whole) * 100 : 0;

  const teachingMethods: DistributionDatum[] = [...methodMap.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([label, stats]) => ({
      label,
      count: stats.count,
      percentage: pct(stats.count, totalCourses),
      enrolled: stats.enrolled,
    }));

  const credits: DistributionDatum[] = [...creditMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([credit, stats]) => ({
      label: `${credit}학점`,
      count: stats.count,
      percentage: pct(stats.count, totalCourses),
      enrolled: stats.enrolled,
    }));

  const professorsTop8: ProfessorDatum[] = [...profMap.entries()]
    .sort((a, b) => {
      if (b[1].count !== a[1].count) return b[1].count - a[1].count;
      return b[1].enrolled - a[1].enrolled;
    })
    .slice(0, 8)
    .map(([name, stats]) => ({
      name,
      affiliation: stats.affiliation,
      count: stats.count,
      totalEnrolled: stats.enrolled,
      avgFillRate: stats.fillCount > 0 ? stats.fillSum / stats.fillCount : 0,
    }));

  const weekdayBase = scheduledCourseCount > 0 ? scheduledCourseCount : totalCourses;
  const weekdays: DistributionDatum[] = ORDERED_WEEKDAYS.map((day) => {
    const stats = weekdayMap.get(day) ?? { count: 0, enrolled: 0 };
    return {
      label: `${day}요일`,
      count: stats.count,
      percentage: pct(stats.count, weekdayBase),
      enrolled: stats.enrolled,
    };
  });

  const hourly: DistributionDatum[] = [...hourMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([hour, stats]) => ({
      label: `${hour}시`,
      count: stats.count,
      percentage: pct(stats.count, weekdayBase),
      enrolled: stats.enrolled,
    }));

  const collegeSummaries: CollegeSummaryDatum[] = [...collegeMap.entries()]
    .sort((a, b) => b[1].courseCount - a[1].courseCount)
    .map(([college, stats]) => {
      let topMethod = "-";
      let topCount = -1;
      for (const [m, cnt] of stats.methodCounts.entries()) {
        if (cnt > topCount) {
          topCount = cnt;
          topMethod = m;
        }
      }
      return {
        college,
        departmentCount: stats.departments.size,
        courseCount: stats.courseCount,
        percentage: pct(stats.courseCount, totalCourses),
        totalEnrolled: stats.enrolled,
        totalCapacity: stats.capacity,
        avgFillRate: stats.fillCount > 0 ? stats.fillSum / stats.fillCount : 0,
        foreignCount: stats.foreignCount,
        foreignRate: pct(stats.foreignCount, stats.courseCount),
        topMethod,
      };
    });

  return {
    kpis: {
      totalCourses,
      totalEnrolled,
      totalCapacity,
      avgFillRate: fillRateCount > 0 ? fillRateSum / fillRateCount : 0,
      aggregateFillRate: pct(totalEnrolled, totalCapacity),
      foreignCount,
      foreignRate: pct(foreignCount, totalCourses),
      maleCount,
      femaleCount,
      retakeCount,
      uniqueCollegeCount: collegeSet.size,
      uniqueDepartmentCount: departmentSet.size,
    },
    teachingMethods,
    credits,
    professorsTop8,
    weekdays,
    hourly,
    scheduledCourseCount,
    collegeSummaries,
  };
}
