"use client";
 
import { motion, useReducedMotion, useMotionValue, useSpring } from "motion/react";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import type { EcellEvent } from "@/data/events";
 
interface EventsCarousel3DProps {
  events: EcellEvent[];
}
 
// Matches Navigation.tsx's nav row height (h-16 md:h-20 → 64px / 80px).
const NAVBAR_HEIGHT = 80;
const TOP_GAP = 32;
const STAGE_TOP = NAVBAR_HEIGHT + TOP_GAP;
 
// How much wheel/touch travel (px) counts as "one deliberate step".
const WHEEL_STEP_THRESHOLD = 55;
const TOUCH_STEP_THRESHOLD = 45;
// How long we ignore further input after a step, so one gesture = one
// card — this is what makes it snap fully to center and then hold.
const STEP_COOLDOWN_MS = 620;
 
function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
 
// Measures the sticky stage's actual rendered box via ResizeObserver, so
// card sizing is always correct for the real screen.
function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 1280, height: 800 });
 
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
 
  return { ref, size };
}
 
// One card's animated position/scale/rotation/opacity, each smoothed by a
// spring so the move into place feels fluid rather than snapping instantly.
// Tuned softer than a default spring so it settles calmly instead of
// overshooting/bouncing.
function useCardMotion() {
  const x = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const scale = useMotionValue(0.82);
  const opacity = useMotionValue(0);
 
  const springX = useSpring(x, { stiffness: 170, damping: 26, mass: 1 });
  const springRotateY = useSpring(rotateY, { stiffness: 170, damping: 26 });
  const springScale = useSpring(scale, { stiffness: 210, damping: 26 });
  const springOpacity = useSpring(opacity, { stiffness: 260, damping: 30 });
 
  return { x, rotateY, scale, opacity, springX, springRotateY, springScale, springOpacity };
}
 
export default function EventsCarousel3D({ events }: EventsCarousel3DProps) {
  const reduce = useReducedMotion();
  const n = events.length;
  const sectionRef = useRef<HTMLDivElement>(null);
  const { ref: stageRef, size: stage } = useElementSize<HTMLDivElement>();
  const [activeIndex, setActiveIndex] = useState(0);
 
  // Card size derived from the real stage box.
  const { CARD_W, CARD_H } = useMemo(() => {
    const availW = Math.max(stage.width, 320);
    const availH = Math.max(stage.height, 420);
    const preferredW = clamp(availW * 0.42, 380, 640);
    const preferredH = preferredW * 0.75; // 4:3
    const scaleDown = Math.min(1, (availH * 0.82) / preferredH);
    const w = preferredW * scaleDown;
    return { CARD_W: w, CARD_H: w * 0.75 };
  }, [stage.width, stage.height]);
 
  // Step to an adjacent (or arbitrary) index, clamped to the ends — no
  // wrap-around, so the first/last card is where scroll hands control
  // back to the page.
  const stepTo = useCallback(
    (index: number) => {
      setActiveIndex((prev) => {
        const next = clamp(index, 0, n - 1);
        return next === prev ? prev : next;
      });
    },
    [n]
  );
 
  // Ref mirror of activeIndex so the wheel/touch listeners (attached once
  // per mount) always read the latest value without needing to re-bind.
  const activeIndexRef = useRef(activeIndex);
  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);
 
  // Wheel + touch handling: while the stage is pinned in view, one
  // deliberate scroll gesture advances exactly one card and then locks
  // input until the transition settles, instead of continuously tracking
  // scroll position. At the first/last card, input passes through so the
  // page can keep scrolling normally past the section.
  useEffect(() => {
    if (reduce || n <= 1) return;
    const stage = stageRef.current;
    if (!stage) return;
 
    let locked = false;
    let wheelAccum = 0;
    let unlockTimer: ReturnType<typeof setTimeout> | null = null;
    let touchStartY: number | null = null;
    let touchAccum = 0;
 
    const lock = () => {
      locked = true;
      if (unlockTimer) clearTimeout(unlockTimer);
      unlockTimer = setTimeout(() => {
        locked = false;
      }, STEP_COOLDOWN_MS);
    };
 
    const isPinned = () => {
      const rect = stage.getBoundingClientRect();
      return Math.abs(rect.top - STAGE_TOP) < 2;
    };
 
    const atBoundary = (dir: 1 | -1) =>
      (dir === 1 && activeIndexRef.current === n - 1) ||
      (dir === -1 && activeIndexRef.current === 0);
 
    const onWheel = (e: WheelEvent) => {
      if (!isPinned()) return;
      const dir: 1 | -1 = e.deltaY > 0 ? 1 : -1;
      if (atBoundary(dir)) return; // let the page scroll on past
 
      e.preventDefault();
      if (locked) return;
 
      wheelAccum += e.deltaY;
      if (Math.abs(wheelAccum) < WHEEL_STEP_THRESHOLD) return;
 
      stepTo(activeIndexRef.current + dir);
      wheelAccum = 0;
      lock();
    };
 
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      touchAccum = 0;
    };
 
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY === null || !isPinned()) return;
      const dy = touchStartY - e.touches[0].clientY;
      const dir: 1 | -1 = dy > 0 ? 1 : -1;
      if (atBoundary(dir)) return; // let the page scroll on past
 
      e.preventDefault();
      touchAccum = dy;
      if (locked || Math.abs(touchAccum) < TOUCH_STEP_THRESHOLD) return;
 
      stepTo(activeIndexRef.current + dir);
      touchStartY = e.touches[0].clientY;
      touchAccum = 0;
      lock();
    };
 
    const onTouchEnd = () => {
      touchStartY = null;
      touchAccum = 0;
    };
 
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
 
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      if (unlockTimer) clearTimeout(unlockTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, n, stepTo]);
 
  // Reduced motion: simple stacked list, no scroll-jacking or 3D transforms.
  if (reduce) {
    return (
      <div className="max-w-lg mx-auto space-y-6">
        {events.map((event) => (
          <PosterCard key={event.title} event={event} cardW={480} cardH={360} />
        ))}
      </div>
    );
  }
 
  return (
    <div
      ref={sectionRef}
      className="relative w-full select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Upcoming events — scroll to browse"
    >
      <div
        className="relative"
        style={{ height: `calc(100vh - ${STAGE_TOP}px + 160px)` }}
      >
        <div
          ref={stageRef}
          className="sticky flex items-center justify-center overflow-hidden"
          style={{
            top: STAGE_TOP,
            height: `calc(100vh - ${STAGE_TOP}px)`,
          }}
        >
          <div
            className="relative w-full h-full flex items-center justify-center"
            style={{ perspective: "1800px" }}
          >
            {events.map((event, i) => {
              const diff = i - activeIndex;
              return (
                <CarouselCard
                  key={event.title}
                  event={event}
                  diff={diff}
                  cardW={CARD_W}
                  cardH={CARD_H}
                  isActive={diff === 0}
                />
              );
            })}
          </div>
        </div>
      </div>
 
      {/* Progress dots — reflect the current snapped index, tappable to jump */}
      <div className="flex items-center justify-center gap-2 mt-4">
        {events.map((event, i) => (
          <button
            key={event.title}
            type="button"
            aria-label={`Show ${event.title}`}
            aria-current={i === activeIndex}
            onClick={() => setActiveIndex(i)}
            className="h-2 rounded-full transition-all duration-300"
            style={{
              width: i === activeIndex ? 24 : 8,
              backgroundColor: i === activeIndex ? "var(--accent)" : "var(--border)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
 
// A single card. Each instance owns its own spring motion values (rather
// than pulling from a fixed-size array of hooks), so this works correctly
// for any number of events — including more than four, which previously
// caused later cards to silently fail to render.
function CarouselCard({
  event,
  diff,
  cardW,
  cardH,
  isActive,
}: {
  event: EcellEvent;
  diff: number;
  cardW: number;
  cardH: number;
  isActive: boolean;
}) {
  const { springX, springRotateY, springScale, springOpacity, x, rotateY, scale, opacity } =
    useCardMotion();
 
  useEffect(() => {
    const abs = Math.abs(diff);
    x.set(diff * cardW * 0.66);
    rotateY.set(diff * -28);
    scale.set(1 - Math.min(abs, 1) * 0.22);
    opacity.set(abs > 1.001 ? 0 : 1 - Math.max(0, abs - 1));
  }, [diff, cardW, x, rotateY, scale, opacity]);
 
  const z = -Math.min(Math.abs(diff), 1) * 160;
  const zIndex = 10 - Math.round(Math.min(Math.abs(diff), 2) * 10);
  // Cards more than two steps away contribute nothing visually — skip
  // rendering them so they can't ever intercept layout/paint.
  if (Math.abs(diff) > 2) return null;
 
  return (
    <motion.div
      className="absolute"
      style={{
        width: cardW,
        height: cardH + 56,
        x: springX,
        rotateY: springRotateY,
        scale: springScale,
        opacity: springOpacity,
        z,
        zIndex,
        transformStyle: "preserve-3d",
        pointerEvents: "none",
      }}
    >
      <PosterCard event={event} cardW={cardW} cardH={cardH} isActive={isActive} />
    </motion.div>
  );
}
 
function PosterCard({
  event,
  cardW,
  cardH,
  isActive = true,
}: {
  event: EcellEvent;
  cardW: number;
  cardH: number;
  isActive?: boolean;
}) {
  return (
    <div className="flex flex-col items-center h-full">
      <div
        className={`relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-surface)] ${
          isActive ? "shadow-2xl" : "opacity-90"
        }`}
        style={{ width: cardW, height: cardH }}
      >
        <img
          src={event.image}
          alt={`${event.title} poster`}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <p
        className={`mt-4 text-center font-[var(--font-space-grotesk)] font-semibold text-[var(--text-primary)] ${
          isActive ? "text-lg" : "text-sm text-[var(--text-secondary)]"
        }`}
      >
        {event.title}
      </p>
    </div>
  );
}