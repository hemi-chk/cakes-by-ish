"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

import { newYear } from "@/config/seasonal";
import { cn } from "@/lib/utils";

import { SeasonalPopup } from "./seasonal-popup";
import { useSeason } from "./use-season";

const useNewYear = () => useSeason(newYear, "newyear");

/** The year being celebrated: this year in January, next year when previewing in December. */
function useCelebratedYear() {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    const [y, m] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date()).split("-").map(Number);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the date is only known in the browser
    setYear(m === 12 ? y + 1 : y);
  }, []);
  return year;
}

// Confetti bursting out of the popper: [x, y, width, height, rotation, colour]
const CONFETTI = [
  [40, 22, 4, 7, 20, "#FBF3E6"],
  [48, 30, 4, 7, -30, "#E9A8B3"],
  [33, 12, 4, 7, 50, "#E8B547"],
  [52, 15, 4, 7, 10, "#FBF3E6"],
  [45, 6, 4, 7, -45, "#B85F72"],
  [57, 25, 4, 7, 35, "#E8B547"],
] as const;

const DOTS = [
  [38, 14, "#E8B547"],
  [55, 33, "#FBF3E6"],
  [27, 18, "#E9A8B3"],
  [58, 8, "#E9A8B3"],
] as const;

/**
 * Party popper in the brand colours: a gold cone with rose stripes, firing white-chocolate, blush, rose
 * and gold confetti. The confetti pops out every few seconds (still for reduced motion).
 */
export function PartyPopper({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <motion.g
        style={{ transformOrigin: "30px 34px" }}
        animate={reduceMotion ? undefined : { scale: [0.55, 1.08, 1, 1], opacity: [0, 1, 1, 1] }}
        transition={{ duration: 2.6, times: [0, 0.18, 0.3, 1], repeat: Infinity, repeatDelay: 1.2, ease: "easeOut" }}
      >
        <path d="M35 28q3-9 10-7t9-8" fill="none" stroke="#E9A8B3" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M38 33q8-3 11 3t10 1" fill="none" stroke="#E8B547" strokeWidth="2.2" strokeLinecap="round" />
        {CONFETTI.map(([x, y, w, h, r, fill]) => (
          <rect
            key={`${x}-${y}`}
            x={x - w / 2}
            y={y - h / 2}
            width={w}
            height={h}
            rx="1"
            fill={fill}
            stroke="rgba(62,42,46,0.25)"
            strokeWidth="0.5"
            transform={`rotate(${r} ${x} ${y})`}
          />
        ))}
        {DOTS.map(([cx, cy, fill]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill={fill} stroke="rgba(62,42,46,0.25)" strokeWidth="0.5" />
        ))}
      </motion.g>
      {/* Cone: tip bottom-left, open end towards the confetti */}
      <path d="M6 58 22.9 26.9 37.1 41.1Z" fill="#E8B547" stroke="#C8912A" strokeWidth="1" strokeLinejoin="round" />
      <path d="M13.6 44 17 37.8 26.2 47 20 50.4Z" fill="#B85F72" />
      <path d="M9.2 52.4 10.6 49.6 14.4 53.4 11.6 54.8Z" fill="#B85F72" />
      <ellipse cx="30" cy="34" rx="10" ry="3.4" transform="rotate(45 30 34)" fill="#C8912A" />
    </svg>
  );
}

/**
 * "Happy New Year" bar above the nav for the first two weeks of January (or with `?newyear=1`). Rose,
 * like the announcement bar, with a popper either side. Shown in the browser only, so it eases open
 * instead of jumping in. `data-announcement` tells the Hero to make room for it.
 */
export function NewYearBanner() {
  const on = useNewYear();
  const year = useCelebratedYear();
  const show = on && year !== null;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence initial={false}>
        {show && (
          <motion.aside
            data-announcement
            aria-label="Happy New Year"
            className="overflow-hidden bg-rose"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="flex min-h-10 items-center justify-center gap-2.5 px-4 py-1.5 text-center text-sm font-medium text-white sm:gap-3">
              <PartyPopper className="size-7 shrink-0" />
              <span>
                Happy New Year {year}!<span className="hidden sm:inline"> Wishing you a sweet year from Cakes by Ish</span>
              </span>
              <PartyPopper className={cn("size-7 shrink-0 -scale-x-100")} />
            </p>
          </motion.aside>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

/** Slide-down New Year message on the homepage (see SeasonalPopup). */
export function NewYearPopup() {
  return (
    <SeasonalPopup
      on={useNewYear()}
      storageKey="new-year-popup-dismissed"
      label="New Year message"
      icon={<PartyPopper className="w-12 shrink-0" />}
      title={<>Celebrate the new year with a sweet taste of&nbsp;cake</>}
      link={{ href: "/cakes", label: "Order your cake" }}
    />
  );
}
