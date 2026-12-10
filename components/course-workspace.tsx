"use client";

import { useState } from "react";
import type { SelectedCourseMenu } from "@/lib/constants/course-menu";
import type { CourseRecord } from "@/lib/types/course";
import { CourseMenuSidebar } from "@/components/course-menu-sidebar";
import { CourseDashboard } from "@/components/dashboard/course-dashboard";

/**
 * Coordinates shared filter state between the left course-category menu
 * and the right-hand analytics dashboard.
 */
export function CourseWorkspace({
  initialCourses,
}: {
  initialCourses: readonly CourseRecord[];
}) {
  const [menuSelection, setMenuSelection] = useState<SelectedCourseMenu>({
    category: null,
    subCategory: null,
  });
  const [selectedCollege, setSelectedCollege] = useState<string | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(
    null
  );

  const handleMenuChange = (next: SelectedCourseMenu) => {
    setMenuSelection(next);
    // Reset college/department drill-down when top/sub category changes so
    // stale filters never leave the dashboard empty.
    setSelectedCollege(null);
    setSelectedDepartment(null);
  };

  const handleCollegeChange = (college: string | null) => {
    setSelectedCollege(college);
    setSelectedDepartment(null);
  };

  return (
    <div className="min-h-dvh bg-white p-3">
      <div className="flex min-h-[calc(100dvh-24px)] flex-col gap-3 md:flex-row">
        <CourseMenuSidebar onSelectionChange={handleMenuChange} />
        <CourseDashboard
          allCourses={initialCourses}
          menuSelection={menuSelection}
          selectedCollege={selectedCollege}
          selectedDepartment={selectedDepartment}
          onCollegeChange={handleCollegeChange}
          onDepartmentChange={setSelectedDepartment}
        />
      </div>
    </div>
  );
}
