"use client";

import { useState } from "react";

export interface TooltipLine {
  readonly label: string;
  readonly value: string;
}

export interface HorizontalBarItem {
  readonly key: string;
  readonly label: string;
  readonly subLabel?: string;
  readonly value: number;
  readonly valueText: string;
  readonly tooltipLines: readonly TooltipLine[];
}

export interface VerticalBarItem {
  readonly key: string;
  readonly label: string;
  readonly shortLabel?: string;
  readonly value: number;
  readonly tooltipLines: readonly TooltipLine[];
}

export interface DonutChartItem {
  readonly key: string;
  readonly label: string;
  readonly value: number;
  readonly percentage: number;
  readonly valueText: string;
  readonly tooltipLines: readonly TooltipLine[];
}

const DONUT_PALETTE = [
  "#1c1917",
  "#57534e",
  "#78716c",
  "#a8a29e",
  "#d97706",
  "#d6d3d1",
] as const;

function FloatingTooltip({
  title,
  lines,
  className = "",
}: {
  title: string;
  lines: readonly TooltipLine[];
  className?: string;
}) {
  return (
    <div
      role="tooltip"
      className={`pointer-events-none z-20 min-w-[160px] rounded-lg border border-stone-700/80 bg-[#1f1d1b] px-3 py-2 text-xs text-stone-100 shadow-lg ${className}`}
    >
      <div className="mb-1 border-b border-white/10 pb-1 font-medium text-white">
        {title}
      </div>
      <div className="space-y-0.5">
        {lines.map((line) => (
          <div
            key={line.label}
            className="flex items-center justify-between gap-4 tabular-nums"
          >
            <span className="text-stone-400">{line.label}</span>
            <span className="font-medium text-stone-100">{line.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Interactive horizontal bar chart with hover/focus concrete numeric tooltips.
 */
export function InteractiveHorizontalBarChart({
  items,
  emptyMessage = "표시할 데이터가 없습니다.",
}: {
  items: readonly HorizontalBarItem[];
  emptyMessage?: string;
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-stone-400">
        {emptyMessage}
      </div>
    );
  }

  const maxValue = Math.max(...items.map((d) => d.value), 1);

  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const isHovered = hoveredKey === item.key;
        const isDimmed = hoveredKey !== null && !isHovered;
        const widthPct = Math.max((item.value / maxValue) * 100, 2);

        return (
          <div
            key={item.key}
            tabIndex={0}
            onMouseEnter={() => setHoveredKey(item.key)}
            onMouseLeave={() => setHoveredKey(null)}
            onFocus={() => setHoveredKey(item.key)}
            onBlur={() => setHoveredKey(null)}
            className={`group relative rounded-lg px-2 py-1.5 outline-none transition-opacity ${
              isHovered ? "bg-stone-50" : ""
            } ${isDimmed ? "opacity-55" : "opacity-100"}`}
          >
            <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-baseline gap-1.5">
                <span className="truncate font-medium text-stone-800">
                  {item.label}
                </span>
                {item.subLabel && (
                  <span className="truncate text-[11px] text-stone-400">
                    {item.subLabel}
                  </span>
                )}
              </div>
              <span className="shrink-0 font-medium tabular-nums text-stone-700">
                {item.valueText}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  isHovered ? "bg-stone-900" : "bg-stone-500"
                }`}
                style={{ width: `${widthPct}%` }}
              />
            </div>

            {isHovered && (
              <FloatingTooltip
                title={item.label}
                lines={item.tooltipLines}
                className="absolute right-2 bottom-full mb-1.5"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Interactive vertical column chart styled after the reference Stone bar chart.
 */
export function InteractiveVerticalBarChart({
  items,
  emptyMessage = "표시할 데이터가 없습니다.",
}: {
  items: readonly VerticalBarItem[];
  emptyMessage?: string;
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-sm text-stone-400">
        {emptyMessage}
      </div>
    );
  }

  const maxValue = Math.max(...items.map((d) => d.value), 1);
  const hoveredItem = items.find((item) => item.key === hoveredKey) ?? null;
  const hoveredIndex = hoveredItem
    ? items.findIndex((item) => item.key === hoveredKey)
    : -1;

  return (
    <div className="relative pt-2">
      {/* Guide gridlines */}
      <div className="relative flex h-48 items-end gap-1.5 border-b border-stone-200 px-1 pt-6 sm:gap-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-6 bottom-0 flex flex-col justify-between"
        >
          {[maxValue, Math.round(maxValue / 2), 0].map((tick, idx) => (
            <div key={idx} className="relative w-full border-t border-dashed border-stone-200/80">
              {idx < 2 && (
                <span className="absolute -top-2.5 left-0 bg-white pr-1 text-[10px] tabular-nums text-stone-400">
                  {tick.toLocaleString("ko-KR")}
                </span>
              )}
            </div>
          ))}
        </div>

        {items.map((item) => {
          const isHovered = hoveredKey === item.key;
          const isDimmed = hoveredKey !== null && !isHovered;
          const heightPct = item.value > 0 ? Math.max((item.value / maxValue) * 100, 4) : 0;

          return (
            <button
              key={item.key}
              type="button"
              onMouseEnter={() => setHoveredKey(item.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onFocus={() => setHoveredKey(item.key)}
              onBlur={() => setHoveredKey(null)}
              aria-label={`${item.label} ${item.value}강좌`}
              className={`relative z-10 flex h-full flex-1 flex-col items-center justify-end outline-none transition-opacity ${
                isDimmed ? "opacity-45" : "opacity-100"
              }`}
            >
              <div className="flex h-full w-full items-end justify-center">
                <div
                  className={`w-full max-w-[36px] rounded-t-md transition-all duration-150 ${
                    isHovered ? "bg-stone-900" : "bg-stone-500/85"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
            </button>
          );
        })}

        {hoveredItem && hoveredIndex >= 0 && (
          <div
            className="pointer-events-none absolute top-0 z-20 -translate-x-1/2"
            style={{
              left: `${((hoveredIndex + 0.5) / items.length) * 100}%`,
            }}
          >
            <FloatingTooltip
              title={hoveredItem.label}
              lines={hoveredItem.tooltipLines}
            />
          </div>
        )}
      </div>

      {/* X-axis labels */}
      <div className="mt-2 flex gap-1.5 px-1 sm:gap-2">
        {items.map((item) => {
          const isHovered = hoveredKey === item.key;
          return (
            <div
              key={item.key}
              className={`flex-1 truncate text-center text-[11px] tabular-nums transition-colors ${
                isHovered ? "font-semibold text-stone-900" : "text-stone-500"
              }`}
            >
              {item.shortLabel ?? item.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Interactive SVG donut chart with hover/focus slice & legend synchronization.
 */
export function InteractiveDonutChart({
  items,
  centerLabel,
  centerValue,
  emptyMessage = "표시할 데이터가 없습니다.",
}: {
  items: readonly DonutChartItem[];
  centerLabel: string;
  centerValue: string;
  emptyMessage?: string;
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-stone-400">
        {emptyMessage}
      </div>
    );
  }

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const hoveredItem = items.find((item) => item.key === hoveredKey) ?? null;

  const slices = items.reduce<
    Array<{
      item: DonutChartItem;
      color: string;
      dashLength: number;
      offset: number;
    }>
  >((acc, item, index) => {
    const prevLength = acc.reduce((sum, s) => sum + s.dashLength, 0);
    const ratio = item.value / total;
    const dashLength = ratio * circumference;
    acc.push({
      item,
      color: DONUT_PALETTE[index % DONUT_PALETTE.length],
      dashLength,
      offset: -prevLength,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#f5f5f4"
            strokeWidth="18"
          />
          {slices.map(({ item, color, dashLength, offset }) => {
            const isHovered = hoveredKey === item.key;
            const isDimmed = hoveredKey !== null && !isHovered;
            return (
              <circle
                key={item.key}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={isHovered ? 22 : 18}
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={offset}
                className="cursor-pointer transition-all duration-150 outline-none"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                tabIndex={0}
                onMouseEnter={() => setHoveredKey(item.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onFocus={() => setHoveredKey(item.key)}
                onBlur={() => setHoveredKey(null)}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-stone-400">
            {hoveredItem ? hoveredItem.label : centerLabel}
          </span>
          <span className="text-base font-semibold tabular-nums text-stone-900">
            {hoveredItem ? `${hoveredItem.percentage.toFixed(1)}%` : centerValue}
          </span>
        </div>

        {hoveredItem && (
          <FloatingTooltip
            title={hoveredItem.label}
            lines={hoveredItem.tooltipLines}
            className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full"
          />
        )}
      </div>

      {/* Interactive Legend */}
      <div className="w-full flex-1 space-y-1.5">
        {slices.map(({ item, color }) => {
          const isHovered = hoveredKey === item.key;
          const isDimmed = hoveredKey !== null && !isHovered;
          return (
            <button
              key={item.key}
              type="button"
              onMouseEnter={() => setHoveredKey(item.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onFocus={() => setHoveredKey(item.key)}
              onBlur={() => setHoveredKey(null)}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-all ${
                isHovered ? "bg-stone-100" : "hover:bg-stone-50"
              } ${isDimmed ? "opacity-50" : "opacity-100"}`}
            >
              <span className="flex items-center gap-2 font-medium text-stone-800">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {item.label}
              </span>
              <span className="tabular-nums text-stone-600">
                {item.valueText}{" "}
                <span className="text-stone-400">
                  ({item.percentage.toFixed(1)}%)
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
