import { Suspense } from "react";
import { getCourses } from "@/lib/supabase/courses";
import { CourseWorkspace } from "@/components/course-workspace";
import { WorkspaceFallback } from "@/components/workspace-fallback";

async function DashboardLoader() {
  const courses = await getCourses();
  return <CourseWorkspace initialCourses={courses} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<WorkspaceFallback />}>
      <DashboardLoader />
    </Suspense>
  );
}
