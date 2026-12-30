"use client";

import { ChevronRight, X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import { newYear } from "@/config/seasonal";
import { cn } from "@/lib/utils";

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

// Confetti burst colours: gold, blush, rose dot, white chocolate, rose
const BURST_COLOURS = ["#E8B547", "#E9A8B3", "#B85F72", "#FBF3E6", "#9A5560"];

type Piece = { x: number; y: number; vx: number; vy: number; w: number; h: number; rot: number; spin: number; colour: string; wobble: number };

/**
 * One-off confetti burst fired from both top corners when the flyer opens, falling across the page for a
 * few seconds. A fixed canvas that ignores clicks, removed when the last piece has fallen.
 */
function ConfettiBurst({ onDone }: { onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    el.width = width * dpr;
    el.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 640 ? 90 : 170;
    const pieces: Piece[] = Array.from({ length: count }, (_, i) => {
      const fromLeft = i % 2 === 0;
      // Fire up and inwards from each top corner
      const angle = (fromLeft ? -55 : -125) * (Math.PI / 180) + (Math.random() - 0.5) * 0.9;
      const speed = 9 + Math.random() * 9;
      return {
        x: fromLeft ? -10 : width + 10,
        y: height * 0.35,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.3,
        colour: BURST_COLOURS[i % BURST_COLOURS.length],
        wobble: Math.random() * Math.PI * 2,
      };
    });

    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const p of pieces) {
        p.vy += 0.22; // gravity
        p.vx *= 0.985; // air
        p.vy = Math.min(p.vy, 5);
        p.wobble += 0.1;
        p.x += p.vx + Math.sin(p.wobble) * 0.6;
        p.y += p.vy;
        p.rot += p.spin;
        if (p.y < height + 20) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        // Squash horizontally as it turns, so the paper looks like it flips
        ctx.scale(Math.cos(p.wobble), 1);
        ctx.fillStyle = p.colour;
        ctx.shadowColor = "rgba(62, 42, 46, 0.25)";
        ctx.shadowBlur = 2;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive > 0) frame = requestAnimationFrame(draw);
      else onDone();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [onDone]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] size-full" />;
}

/** Four-point gold sparkle that twinkles. */
function Sparkle({ className, delay = 0 }: { className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("absolute", className)}
      animate={reduceMotion ? undefined : { scale: [0.6, 1.1, 0.6], opacity: [0.35, 1, 0.35], rotate: [0, 20, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z" fill="#E8B547" />
    </motion.svg>
  );
}

/**
 * Full-screen New Year flyer on the homepage: a cocoa overlay with a big gold year, party poppers either
 * side, twinkling sparkles and a confetti burst across the page. Order your cake is the one main action.
 * It fades away by itself after 7 seconds (the gold line along the bottom counts down), or sooner with the
 * X, "Maybe later", a tap outside the text, or Escape. Then it stays closed for the visit
 * (sessionStorage), except when previewing with `?newyear=1`, so it can be tried again and again.
 */
export function NewYearPopup() {
  const on = useNewYear();
  const year = useCelebratedYear();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    if (!on) return;
    const previewing = new URLSearchParams(window.location.search).get("newyear") === "1";
    let dismissed = false;
    try {
      dismissed = !previewing && sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {}
    if (dismissed) return;
    const timer = setTimeout(() => {
      setOpen(true);
      setConfetti(true);
    }, 900);
    return () => clearTimeout(timer);
  }, [on]);

  const close = useCallback(() => {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }, []);

  const confettiDone = useCallback(() => setConfetti(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Closes by itself after a few seconds
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(close, AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [open, close]);

  const digits = String(year ?? "").split("");

  return (
    <MotionConfig reducedMotion="user">
      {confetti && !reduceMotion && <ConfettiBurst onDone={confettiDone} />}
      <AnimatePresence>
        {open && year !== null && (
          <motion.aside
            aria-label="New Year message"
            onClick={(e) => e.target === e.currentTarget && close()}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-cocoa/90 px-5 text-center backdrop-blur-[6px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
            transition={{ duration: 0.35 }}
          >
            {/* Soft rose glow behind the year */}
            <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 size-[min(90vw,620px)] -translate-1/2 rounded-full bg-rose/40 blur-3xl" />

            <Sparkle className="top-[12%] left-[10%] size-6" />
            <Sparkle className="top-[18%] right-[14%] size-4" delay={0.5} />
            <Sparkle className="top-[42%] left-[6%] size-3" delay={1.3} />
            <Sparkle className="right-[8%] bottom-[30%] size-6" delay={0.9} />
            <Sparkle className="bottom-[14%] left-[18%] size-4" delay={1.7} />
            <Sparkle className="right-[24%] bottom-[10%] size-3" delay={0.2} />

            <button
              type="button"
              onClick={close}
              aria-label="Close New Year message"
              className="absolute top-4 right-4 flex size-12 items-center justify-center rounded-full text-footer-muted transition-colors hover:bg-white/10 hover:text-white-choc focus-visible:outline-white-choc"
            >
              <X aria-hidden="true" className="size-6" strokeWidth={1.8} />
            </button>

            <motion.div
              className="relative flex max-w-[720px] flex-col items-center"
              initial={{ y: 40, scale: 0.9 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: -30, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
            >
              <p className="type-eyebrow text-footer-link">Happy New Year</p>

              <div className="mt-3 flex items-center justify-center gap-2 sm:gap-5">
                <PartyPopper className="size-16 shrink-0 sm:size-28" />
                <p className="flex font-display text-[88px] leading-none font-semibold text-[#E8B547] sm:text-[150px]" aria-label={String(year)}>
                  {digits.map((d, i) => (
                    <motion.span
                      key={i}
                      aria-hidden="true"
                      initial={{ y: -60, opacity: 0, rotate: -14 }}
                      animate={{ y: 0, opacity: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 380, damping: 15, delay: 0.3 + i * 0.1 }}
                    >
                      {d}
                    </motion.span>
                  ))}
                </p>
                <PartyPopper className="size-16 shrink-0 -scale-x-100 sm:size-28" />
              </div>

              <h2 className="type-display-md mt-6 max-w-[620px] text-balance text-white-choc">
                Celebrate the new year with a sweet taste of cake
              </h2>
              <p className="type-body-lg mx-auto mt-4 max-w-[440px] text-footer-muted">
                Birthdays, anniversaries or just because. Start {year} with something sweet, baked fresh for you.
              </p>

              <div className="mt-8 flex flex-col items-center gap-1">
                <Button asChild variant="pillCream" size="lg">
                  <Link href="/cakes" onClick={close}>
                    Order your cake
                    <ChevronRight aria-hidden="true" />
                  </Link>
                </Button>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex min-h-11 items-center px-3 text-sm text-footer-link underline-offset-4 hover:text-white-choc hover:underline focus-visible:outline-white-choc"
                >
                  Maybe later
                </button>
              </div>
            </motion.div>

            {/* Gold line along the bottom that runs down until the flyer closes itself */}
            <motion.div
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-1 bg-[#E8B547]"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: AUTO_CLOSE_MS / 1000, ease: "linear" }}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

/** How long the full-screen flyer stays before it fades away on its own. */
const AUTO_CLOSE_MS = 7000;
const STORAGE_KEY = "new-year-popup-dismissed";
