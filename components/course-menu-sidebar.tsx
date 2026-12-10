"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  buildCoursesHref,
  COURSE_MENU_CATEGORIES,
  type CourseCategoryMenuItem,
  type SelectedCourseMenu,
} from "@/lib/constants/course-menu";

const DEFAULT_EXPANDED_IDS = ["basic-liberal-arts"];

interface CourseMenuSidebarProps {
  /** Callback mode (e.g. `/dashboard`): filters in-place without navigating. */
  onSelectionChange?: (selection: SelectedCourseMenu) => void;
  /** Active selection highlighted on `/courses` or `/dashboard`. */
  activeSelection?: SelectedCourseMenu;
}

function TwoLineMenuIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 5.5H13.5M2.5 10.5H13.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function getInitialExpandedIds(active?: SelectedCourseMenu): string[] {
  if (!active?.category) return DEFAULT_EXPANDED_IDS;
  const matched = COURSE_MENU_CATEGORIES.find(
    (item) => item.value === active.category
  );
  if (!matched) return DEFAULT_EXPANDED_IDS;
  return DEFAULT_EXPANDED_IDS.includes(matched.id)
    ? DEFAULT_EXPANDED_IDS
    : [...DEFAULT_EXPANDED_IDS, matched.id];
}

/**
 * Floating dark inverted sidebar menu displaying static `이수구분` (parent)
 * and `이수영역` (child) items modeled after `design_ref1.jpg`.
 */
export function CourseMenuSidebar({
  onSelectionChange,
  activeSelection,
}: CourseMenuSidebarProps) {
  const router = useRouter();
  const isCallbackMode = Boolean(onSelectionChange);

  const [localSelection, setLocalSelection] = useState<SelectedCourseMenu>(
    activeSelection ?? { category: null, subCategory: null }
  );
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    getInitialExpandedIds(activeSelection)
  );
  const [mobileOpen, setMobileOpen] = useState(true);

  const selection =
    !isCallbackMode && activeSelection ? activeSelection : localSelection;

  const allExpanded = expandedIds.length === COURSE_MENU_CATEGORIES.length;

  const updateSelection = (next: SelectedCourseMenu) => {
    setLocalSelection(next);
    onSelectionChange?.(next);
  };

  const handleSelectAll = () => {
    updateSelection({ category: null, subCategory: null });
  };

  const handleParentClick = (item: CourseCategoryMenuItem) => {
    const isExpanded = expandedIds.includes(item.id);
    const isSameParentSelected =
      selection.category === item.value && selection.subCategory === null;

    if (!isExpanded) {
      setExpandedIds((prev) => [...prev, item.id]);
    } else if (isSameParentSelected || !isCallbackMode) {
      setExpandedIds((prev) => prev.filter((id) => id !== item.id));
    }

    if (isCallbackMode) {
      updateSelection({ category: item.value, subCategory: null });
    }
  };

  const handleSubItemClick = (categoryValue: string, subValue: string) => {
    updateSelection({ category: categoryValue, subCategory: subValue });
  };

  const handleToggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(COURSE_MENU_CATEGORIES.map((item) => item.id));
    }
  };

  const handleReset = () => {
    setLocalSelection({ category: null, subCategory: null });
    setExpandedIds(DEFAULT_EXPANDED_IDS);
    if (onSelectionChange) {
      onSelectionChange({ category: null, subCategory: null });
    } else {
      router.push("/");
    }
  };

  const selectionSummary = selection.subCategory
    ? `${selection.category} · ${selection.subCategory}`
    : selection.category ?? "전체 교과목";

  const isAllSelected =
    selection.category === null && selection.subCategory === null;

  const allCardClass = `flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
    isAllSelected
      ? "border-white/25 bg-white/[0.08]"
      : "border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.055]"
  }`;

  const allCardInner = (
    <>
      <div>
        <div className="text-[10.5px] leading-4 text-stone-400">이수구분</div>
        <div className="text-[13px] font-medium leading-5 text-stone-100">
          전체 교과목
        </div>
      </div>
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={isAllSelected ? "text-stone-100" : "text-stone-400"}
      >
        <path
          d="M8 1.75L13.41 4.875V11.125L8 14.25L2.59 11.125V4.875L8 1.75Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
      </svg>
    </>
  );

  return (
    <aside
      aria-label="이수구분 및 이수영역 메뉴"
      className="w-full md:w-[244px] md:shrink-0"
    >
      <div className="flex flex-col overflow-hidden rounded-xl border border-stone-800/90 bg-[#1f1d1b] text-stone-100 shadow-[0_8px_24px_rgba(0,0,0,0.12)] md:sticky md:top-3 md:h-[calc(100dvh-24px)]">
        {/* Sidebar header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-3">
          <Link
            href="/"
            className="text-[13px] font-medium tracking-[-0.01em] text-stone-100 hover:text-white"
          >
            Menu
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="메뉴 펼치기 또는 접기"
            className="inline-flex h-6 w-6 items-center justify-center rounded text-stone-300 transition-colors hover:bg-white/[0.08] hover:text-white md:hidden"
          >
            <TwoLineMenuIcon />
          </button>
          <button
            type="button"
            onClick={handleToggleExpandAll}
            title={
              allExpanded ? "모든 하위 메뉴 접기" : "모든 하위 메뉴 펼치기"
            }
            aria-label={
              allExpanded ? "모든 하위 메뉴 접기" : "모든 하위 메뉴 펼치기"
            }
            className="hidden h-6 w-6 items-center justify-center rounded text-stone-300 transition-colors hover:bg-white/[0.08] hover:text-white md:inline-flex"
          >
            <TwoLineMenuIcon />
          </button>
        </div>

        {/* Menu body */}
        <div
          className={`${
            mobileOpen ? "flex" : "hidden md:flex"
          } min-h-0 flex-1 flex-col`}
        >
          <nav className="sidebar-scroll flex-1 space-y-2 overflow-y-auto p-2.5">
            {/* Top standalone card: All courses */}
            {isCallbackMode ? (
              <button
                type="button"
                onClick={handleSelectAll}
                aria-pressed={isAllSelected}
                className={allCardClass}
              >
                {allCardInner}
              </button>
            ) : (
              <Link href="/" className={allCardClass}>
                {allCardInner}
              </Link>
            )}

            {/* Grouped parent (이수구분) + child (이수영역) sections */}
            {COURSE_MENU_CATEGORIES.map((category) => {
              const isExpanded = expandedIds.includes(category.id);
              const isParentSelected = selection.category === category.value;
              const isExactParentSelected =
                isParentSelected && selection.subCategory === null;

              return (
                <div
                  key={category.id}
                  className={`overflow-hidden rounded-lg border transition-colors ${
                    isParentSelected
                      ? "border-white/20 bg-white/[0.04]"
                      : "border-white/[0.08] bg-white/[0.025]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleParentClick(category)}
                    aria-expanded={isExpanded}
                    aria-pressed={isExactParentSelected}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left transition-colors ${
                      isExactParentSelected
                        ? "bg-white/[0.07]"
                        : "hover:bg-white/[0.045]"
                    }`}
                  >
                    <div>
                      <div className="text-[10.5px] leading-4 text-stone-400">
                        {category.group}
                      </div>
                      <div className="text-[13px] font-medium leading-5 text-stone-100">
                        {category.label}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full transition-colors ${
                          isParentSelected
                            ? "bg-stone-200 ring-2 ring-stone-200/20"
                            : "bg-stone-600/80"
                        }`}
                      />
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        aria-hidden="true"
                        className={`text-stone-400 transition-transform duration-150 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      >
                        <path
                          d="M3 4.5L6 7.5L9 4.5"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </button>

                  {isExpanded && (
                    <ul
                      aria-label={`${category.label} 이수영역`}
                      className="divide-y divide-white/[0.06] border-t border-white/[0.07] bg-black/20"
                    >
                      {category.children.map((sub) => {
                        const isSubSelected =
                          selection.category === category.value &&
                          selection.subCategory === sub.value;

                        const itemClass = `flex w-full items-center justify-between px-3 py-2 text-left text-[12.5px] transition-colors ${
                          isSubSelected
                            ? "bg-white/[0.09] font-medium text-white"
                            : "text-stone-300 hover:bg-white/[0.04] hover:text-stone-100"
                        }`;

                        const itemInner = (
                          <>
                            <span className="truncate">{sub.label}</span>
                            <span
                              aria-hidden="true"
                              className={`ml-2 h-2 w-2 shrink-0 rounded-full transition-colors ${
                                isSubSelected
                                  ? "bg-stone-100 ring-2 ring-stone-100/25"
                                  : "bg-stone-600/60"
                              }`}
                            />
                          </>
                        );

                        return (
                          <li key={sub.id}>
                            {isCallbackMode ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleSubItemClick(category.value, sub.value)
                                }
                                aria-pressed={isSubSelected}
                                className={itemClass}
                              >
                                {itemInner}
                              </button>
                            ) : (
                              <Link
                                href={buildCoursesHref(
                                  category.value,
                                  sub.value
                                )}
                                className={itemClass}
                              >
                                {itemInner}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Bottom footer actions */}
          <div className="space-y-1.5 border-t border-white/[0.08] bg-[#1b1917] p-2.5">
            <div
              title={selectionSummary}
              className="truncate rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-center font-mono text-[11px] text-stone-300"
            >
              {selectionSummary}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleToggleExpandAll}
                className="rounded-md border border-white/[0.09] bg-white/[0.03] px-2 py-1.5 text-[11.5px] font-medium text-stone-200 transition-colors hover:bg-white/[0.07]"
              >
                {allExpanded ? "모두 접기" : "모두 펼치기"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-md border border-white/[0.09] bg-white/[0.03] px-2 py-1.5 text-[11.5px] font-medium text-stone-200 transition-colors hover:bg-white/[0.07]"
              >
                선택 초기화
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
