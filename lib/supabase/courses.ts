import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { CourseRecord } from "@/lib/types/course";

interface RawCourseRow {
  순번: number;
  학기: string | null;
  "대학(원)": string | null;
  "학과(부)": string | null;
  학년: string | null;
  이수구분: string | null;
  이수영역: string | null;
  학수번호: string | null;
  교과목명: string | null;
  "교과목명(영문)": string | null;
  담당교수: string | null;
  소속: string | null;
  강의실: string | null;
  "시간표(교시)": string | null;
  "시간표(시간)": string | null;
  교시유형: string | null;
  학점: number | null;
  시수: number | null;
  이론: number | null;
  실습: number | null;
  정원: number | null;
  수강: number | null;
  "수강(남)": number | null;
  "수강(여)": number | null;
  재수강: number | null;
  수업구분: string | null;
  수업유형: string | null;
  집중이수제: string | null;
  성적평가: string | null;
  원어강의: string | null;
}

const DAY_ORDER = ["월", "화", "수", "목", "금", "토", "일"] as const;

function normalizeArea(category: string, area: string | null): string {
  const cleaned = (area ?? "").trim();
  // Normalize corrupted replacement character on `전공심화` (e.g. `순번: 1190`).
  if (cleaned.includes("\ufffd") && category === "전공심화") {
    return "전공심화";
  }
  return cleaned || category || "미지정";
}

function parseScheduleDays(scheduleTime: string | null): string[] {
  if (!scheduleTime) return [];
  const matches = scheduleTime.match(/[월화수목금토일](?=\()/g);
  if (!matches) return [];
  const unique = new Set(matches);
  return DAY_ORDER.filter((day) => unique.has(day));
}

function parseStartHours(scheduleTime: string | null): string[] {
  if (!scheduleTime) return [];
  const matches = [...scheduleTime.matchAll(/(\d{2}):\d{2}~/g)];
  const unique = new Set(matches.map((m) => m[1]));
  return [...unique].sort();
}

function mapRawRow(row: RawCourseRow): CourseRecord {
  const category = (row.이수구분 ?? "").trim() || "미지정";
  const scheduleTime = (row["시간표(시간)"] ?? "").trim();

  return {
    id: row.순번,
    semester: (row.학기 ?? "").replace(/\ufffd/g, "기").trim() || "2026년 2학기",
    college: (row["대학(원)"] ?? "").trim() || "기타",
    department: (row["학과(부)"] ?? "").trim() || "기타",
    grade: (row.학년 ?? "").trim() || "-",
    category,
    area: normalizeArea(category, row.이수영역),
    code: (row.학수번호 ?? "").trim(),
    name: (row.교과목명 ?? "").trim(),
    nameEn: (row["교과목명(영문)"] ?? "").trim(),
    professor: (row.담당교수 ?? "").trim() || "미정",
    affiliation: (row.소속 ?? "").trim(),
    room: (row.강의실 ?? "").trim(),
    schedulePeriod: (row["시간표(교시)"] ?? "").trim(),
    scheduleTime,
    periodType: (row.교시유형 ?? "").trim(),
    credits: row.학점 ?? 0,
    hours: row.시수 ?? 0,
    theory: row.이론 ?? 0,
    practice: row.실습 ?? 0,
    capacity: row.정원 ?? 0,
    enrolled: row.수강 ?? 0,
    enrolledMale: row["수강(남)"] ?? 0,
    enrolledFemale: row["수강(여)"] ?? 0,
    retake: row.재수강 ?? 0,
    classDivision: (row.수업구분 ?? "").trim(),
    teachingMethod: (row.수업유형 ?? "").trim() || "미지정",
    intensive: (row.집중이수제 ?? "").trim(),
    grading: (row.성적평가 ?? "").trim(),
    isForeign: (row.원어강의 ?? "").trim().toUpperCase() === "Y",
    days: parseScheduleDays(scheduleTime),
    startHours: parseStartHours(scheduleTime),
  };
}

/**
 * Fetch and cache all courses from the Supabase `courses1` table on the server.
 * Uses `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server because `anon` RLS
 * blocks unauthenticated reads on `courses1`.
 */
export async function getCourses(): Promise<CourseRecord[]> {
  "use cache";
  cacheLife("hours");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const rows: RawCourseRow[] = [];
  const pageSize = 1000;

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("courses1")
      .select("*")
      .order("순번", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Failed to fetch courses1: ${error.message}`);
    }
    if (!data || data.length === 0) break;

    rows.push(...(data as RawCourseRow[]));
    if (data.length < pageSize) break;
  }

  return rows.map(mapRawRow);
}
