import React from "react";
import { PopNumber } from "../ui/pop-number";
import { cn } from "@/lib/utils";

/**
 * Status rows set into a slot of bare board. Used for the mission-progress
 * strip on the hero's base and inside the assistant, where it reports its
 * own processing stages.
 */

const STATUS_LAMP = {
  good: "bg-paint rounded-full",
  delayed: "bg-paint-dim rounded-full animate-dot-pulse",
  suspended: "bg-flag rounded-full animate-dot-pulse",
  idle: "bg-ink-faint rounded-full",
};

export const BoardShell = ({ title, meta, children, className, bodyClassName }) => (
  <div className={cn("overflow-hidden rounded-unit border border-ink/15", className)}>
    <div className="flex items-baseline justify-between gap-3 border-b border-ink/15 bg-paper-3 px-3 py-1.5">
      <span className="stamp-label-wide text-legend text-ink-soft">{title}</span>
      {meta && <span className="font-stamp text-legend text-ink-faint">{meta}</span>}
    </div>
    <div className={cn("corrugated px-3 py-2.5", bodyClassName)}>{children}</div>
  </div>
);

export const BoardRow = ({ label, value, status = "idle", emphasis = false, lampProps }) => (
  <div className="flex items-center gap-2.5 py-[3px]">
    {/* Explicit h-/w- rather than size-, so a utility of equal specificity
        cannot silently win over the lamp's dimensions. */}
    <span
      aria-hidden="true"
      className={cn("h-2 w-2 shrink-0", STATUS_LAMP[status] || STATUS_LAMP.idle)}
      {...lampProps}
    />
    <span
      className={cn(
        "stamped min-w-0 flex-1 truncate text-label uppercase tracking-stamp",
        emphasis ? "font-semibold" : "font-normal opacity-85"
      )}
    >
      {label}
    </span>
    {value !== undefined && value !== null && (
      <span className="stamped tabular shrink-0 text-label font-semibold">{value}</span>
    )}
  </div>
);

/**
 * Mission progress, on one line along the hero's base.
 *
 * One punched hole per achievement, in registry order, filled in as each is
 * earned, so the count and the shape of what is left both read at a glance.
 *
 * Nothing here is asserted: holes come straight from the unlock map, so an
 * untouched visit reads honestly as zero.
 */
export const MissionProgress = ({ unlocked, total, className }) => {
  const safeTotal = Math.max(total, 0);
  const safeUnlocked = Math.min(Math.max(unlocked, 0), safeTotal);

  return (
    <div
      role="status"
      aria-label={`Mission progress: ${safeUnlocked} of ${safeTotal} logged`}
      className={cn(
        "corrugated relative z-10 flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-2.5 sm:px-9",
        className
      )}
    >
      <span className="stamped text-legend uppercase tracking-stamp-wide opacity-80">
        Mission progress
      </span>

      {/* The holes are struck left to right, 40ms apart, once. */}
      <span aria-hidden="true" className="flex items-center gap-1">
        {Array.from({ length: safeTotal }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-2.5 w-2.5 shrink-0 animate-cell-strike rounded-full",
              index < safeUnlocked ? "bg-paint" : "bg-board-deep/45"
            )}
            style={{ animationDelay: `${index * 40}ms` }}
          />
        ))}
      </span>

      <span className="stamped tabular text-legend font-semibold uppercase tracking-stamp">
        <PopNumber value={safeUnlocked} />/{safeTotal}
      </span>
    </div>
  );
};
