"use client";

import { useState } from "react";
import { COURSE_MENU_CATEGORIES } from "@/lib/constants/course-menu";

/**
 * UI-only course search bar allowing selection of `이수구분` and `이수영역`
 * before searching by `교과목명`. Filtering logic is intentionally omitted.
 */
export function CourseSearchBar() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [keyword, setKeyword] = useState("");

  const activeCategory = COURSE_MENU_CATEGORIES.find(
    (c) => c.value === selectedCategory
  );
  const areaOptions = activeCategory
    ? activeCategory.children
    : COURSE_MENU_CATEGORIES.flatMap((c) => c.children);

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setSelectedArea("");
  };

  return (
    <section
      aria-label="교과목 검색"
      className="rounded-xl border border-stone-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-4"
    >
      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-2.5 lg:flex-row lg:items-center"
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:items-center">
          <select
            aria-label="이수구분 선택"
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="h-10 rounded-lg border border-stone-200 bg-stone-50 px-3 text-xs font-medium text-stone-800 transition-colors focus:border-stone-400 focus:bg-white focus:outline-none lg:w-36"
          >
            <option value="">이수구분 전체</option>
            {COURSE_MENU_CATEGORIES.map((category) => (
              <option key={category.id} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>

          <select
            aria-label="이수영역 선택"
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="h-10 rounded-lg border border-stone-200 bg-stone-50 px-3 text-xs font-medium text-stone-800 transition-colors focus:border-stone-400 focus:bg-white focus:outline-none lg:w-40"
          >
            <option value="">이수영역 전체</option>
            {areaOptions.map((area) => (
              <option key={area.id} value={area.value}>
                {area.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex flex-1 items-center">
            <span className="pointer-events-none absolute left-3 inline-flex items-center rounded border border-stone-200 bg-stone-100 px-1.5 py-0.5 text-[10.5px] font-medium text-stone-600">
              교과목명
            </span>
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="검색할 교과목명을 입력하세요"
              aria-label="교과목명 검색어 입력"
              className="h-10 w-full rounded-lg border border-stone-200 bg-stone-50 pr-9 pl-[72px] text-xs text-stone-900 placeholder:text-stone-400 transition-colors focus:border-stone-400 focus:bg-white focus:outline-none"
            />
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute right-3 text-stone-400"
            >
              <circle
                cx="7"
                cy="7"
                r="4.75"
                stroke="currentColor"
                strokeWidth="1.35"
              />
              <path
                d="M10.5 10.5L13.75 13.75"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <button
            type="submit"
            className="h-10 shrink-0 rounded-lg bg-[#1c1917] px-4 text-xs font-medium text-white transition-colors hover:bg-stone-800"
          >
            검색
          </button>
        </div>
      </form>
    </section>
  );
}
