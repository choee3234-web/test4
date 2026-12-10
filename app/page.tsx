import { Suspense } from "react";
import { connection } from "next/server";
import { getCourses } from "@/lib/supabase/courses";
import type { CourseRecord } from "@/lib/types/course";
import { buildCoursesHref } from "@/lib/constants/course-menu";
import {
  CourseHomeView,
  type CourseSectionGroup,
} from "@/components/home/course-home-view";
import { WorkspaceFallback } from "@/components/workspace-fallback";

const CARDS_PER_SECTION = 8;

function pickRandomCourses(
  items: readonly CourseRecord[],
  count: number
): CourseRecord[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

async function HomeCoursesLoader() {
  await connection();
  const allCourses = await getCourses();

  const sections: CourseSectionGroup[] = [
    {
      id: "academic-foundations",
      title: "학문의 기초",
      subtitle: "기초교양 · 학문의기초 랜덤 추천",
      href: buildCoursesHref("기초교양", "학문의기초"),
      courses: pickRandomCourses(
        allCourses.filter((c) => c.area === "학문의기초"),
        CARDS_PER_SECTION
      ),
    },
    {
      id: "core-liberal-arts",
      title: "핵심교양",
      subtitle: "핵심교양 랜덤 추천",
      href: buildCoursesHref("핵심교양", null),
      courses: pickRandomCourses(
        allCourses.filter((c) => c.category === "핵심교양"),
        CARDS_PER_SECTION
      ),
    },
    {
      id: "advanced-liberal-arts",
      title: "심화교양",
      subtitle: "심화교양 랜덤 추천",
      href: buildCoursesHref("심화교양", null),
      courses: pickRandomCourses(
        allCourses.filter((c) => c.category === "심화교양"),
        CARDS_PER_SECTION
      ),
    },
  ];

  return <CourseHomeView sections={sections} />;
}

export default function Home() {
  return (
    <Suspense fallback={<WorkspaceFallback />}>
      <HomeCoursesLoader />
    </Suspense>
  );
}
