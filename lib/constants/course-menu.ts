export interface CourseSubMenuItem {
  readonly id: string;
  readonly label: string;
  readonly value: string;
}

export interface CourseCategoryMenuItem {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly group: "교양" | "전공";
  readonly children: readonly CourseSubMenuItem[];
}

/**
 * Static hierarchy of unique `이수구분` (parent) and `이수영역` (child) values
 * extracted from the Supabase `courses1` table so runtime rendering does not
 * query or aggregate the table on every request.
 */
export const COURSE_MENU_CATEGORIES: readonly CourseCategoryMenuItem[] = [
  {
    id: "basic-liberal-arts",
    label: "기초교양",
    value: "기초교양",
    group: "교양",
    children: [
      {
        id: "academic-foundations",
        label: "학문의기초",
        value: "학문의기초",
      },
      {
        id: "basic-science-engineering",
        label: "기초과학ㆍ공학",
        value: "기초과학ㆍ공학",
      },
    ],
  },
  {
    id: "core-liberal-arts",
    label: "핵심교양",
    value: "핵심교양",
    group: "교양",
    children: [
      {
        id: "core-humanities",
        label: "(핵심)인문",
        value: "(핵심)인문",
      },
      {
        id: "core-social",
        label: "(핵심)사회",
        value: "(핵심)사회",
      },
      {
        id: "core-foreign-language",
        label: "(핵심)외국어",
        value: "(핵심)외국어",
      },
      {
        id: "core-arts-sports",
        label: "(핵심)예술체육",
        value: "(핵심)예술체육",
      },
      {
        id: "core-inu-seminar",
        label: "(핵심)INU세미나",
        value: "(핵심)INU세미나",
      },
      {
        id: "core-science-tech",
        label: "(핵심)과학기술",
        value: "(핵심)과학기술",
      },
    ],
  },
  {
    id: "advanced-liberal-arts",
    label: "심화교양",
    value: "심화교양",
    group: "교양",
    children: [
      {
        id: "adv-humanities",
        label: "인문",
        value: "인문",
      },
      {
        id: "adv-social",
        label: "사회",
        value: "사회",
      },
      {
        id: "adv-foreign-language",
        label: "외국어",
        value: "외국어",
      },
      {
        id: "adv-arts-sports",
        label: "예술체육",
        value: "예술체육",
      },
      {
        id: "adv-science-tech",
        label: "과학기술",
        value: "과학기술",
      },
    ],
  },
  {
    id: "major-foundations",
    label: "전공기초",
    value: "전공기초",
    group: "전공",
    children: [
      {
        id: "major-foundations-area",
        label: "전공기초",
        value: "전공기초",
      },
    ],
  },
  {
    id: "major-core",
    label: "전공핵심",
    value: "전공핵심",
    group: "전공",
    children: [
      {
        id: "major-core-area",
        label: "전공핵심",
        value: "전공핵심",
      },
    ],
  },
  {
    id: "major-advanced",
    label: "전공심화",
    value: "전공심화",
    group: "전공",
    children: [
      {
        id: "major-advanced-area",
        label: "전공심화",
        value: "전공심화",
      },
    ],
  },
] as const;

export interface SelectedCourseMenu {
  readonly category: string | null;
  readonly subCategory: string | null;
}

/**
 * Build the `/courses` catalog URL for a given `이수구분` and `이수영역`.
 */
export function buildCoursesHref(
  category: string | null,
  area: string | null
): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (area) params.set("area", area);
  const qs = params.toString();
  return qs ? `/courses?${qs}` : "/courses";
}
