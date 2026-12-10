import { Suspense } from "react";
import { getCourses } from "@/lib/supabase/courses";
import { CourseCatalogView } from "@/components/courses/course-catalog-view";
import { WorkspaceFallback } from "@/components/workspace-fallback";

function pickParam(value: string | string[] | undefined): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (Array.isArray(value) && value.length > 0) {
    const trimmed = value[0].trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

async function CoursesCatalogLoader({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const category = pickParam(params.category);
  const area = pickParam(params.area);

  const allCourses = await getCourses();
  const filteredCourses = allCourses.filter((course) => {
    if (category && course.category !== category) return false;
    if (area && course.area !== area) return false;
    return true;
  });

  return (
    <CourseCatalogView
      key={`${category ?? "all"}-${area ?? "all"}`}
      courses={filteredCourses}
      category={category}
      area={area}
    />
  );
}

export default function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<WorkspaceFallback />}>
      <CoursesCatalogLoader searchParams={searchParams} />
    </Suspense>
  );
}
