"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { SelectedCourseMenu } from "@/lib/constants/course-menu";
import type { CourseRecord } from "@/lib/types/course";
import { CourseMenuSidebar } from "@/components/course-menu-sidebar";
import { CourseSearchBar } from "@/components/home/course-search-bar";
import { CourseDetailModal } from "@/components/home/course-detail-modal";
import { LoginModal } from "@/components/auth/login-modal";

/**
 * Shared layout shell for course list pages (`/` and `/courses`) featuring the
 * left sidebar menu, top-right `로그인` link (opening an in-place modal
 * without route navigation), search bar, and detail modal.
 */
export function CourseListShell({
  activeSelection,
  mainAriaLabel,
  selectedCourse,
  onCloseDetail,
  children,
}: {
  readonly activeSelection?: SelectedCourseMenu;
  readonly mainAriaLabel: string;
  readonly selectedCourse: CourseRecord | null;
  readonly onCloseDetail: () => void;
  readonly children: ReactNode;
}) {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-white p-3">
      <div className="flex min-h-[calc(100dvh-24px)] flex-col gap-3 md:flex-row">
        <CourseMenuSidebar activeSelection={activeSelection} />

        <main
          aria-label={mainAriaLabel}
          className="min-w-0 flex-1 rounded-2xl border border-stone-200/80 bg-[#f7f7f6] p-4 sm:p-6"
        >
          <div className="mx-auto max-w-[1360px] space-y-5">
            {/* Top-right utility links */}
            <div className="flex items-center justify-end gap-2">
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center rounded-lg border border-stone-200 bg-white px-3 text-xs font-medium text-stone-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-stone-50"
              >
                분석 대시보드
              </Link>
              <a
                href="#login"
                onClick={(event) => {
                  event.preventDefault();
                  setLoginOpen(true);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-xs font-medium text-stone-900 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-stone-300 hover:bg-stone-50"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-stone-900"
                />
                로그인
              </a>
            </div>

            <CourseSearchBar />

            {children}
          </div>
        </main>
      </div>

      <CourseDetailModal course={selectedCourse} onClose={onCloseDetail} />
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}
