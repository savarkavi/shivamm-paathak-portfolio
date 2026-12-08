"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  clamp,
  normalizeWheelDelta,
  wrapRange,
  wrapUnit,
} from "./galleryLayout";

const DESKTOP_BREAKPOINT_QUERY = "(min-width: 768px)";

/** Full vertical loop duration (50% strip height) in seconds, matching original 120s cycle */
const VERTICAL_LOOP_DURATION_S = 120;
const BASE_CYCLE_SPEED = 1 / VERTICAL_LOOP_DURATION_S;

/** Desktop cursor hover panning */
const HOVER_DEADZONE = 0.08;
const HOVER_MAX_SPEED_PX_S = 900;
const HOVER_SMOOTHING = 8;

/** Wheel / trackpad smooth damping */
const WHEEL_Y_MULTIPLIER = 1.15;
const WHEEL_X_MULTIPLIER = 1.0;
const WHEEL_DAMPING = 7.5;

/** Touch / mobile drag & momentum physics */
const DRAG_THRESHOLD_PX = 6;
const TOUCH_Y_MULTIPLIER = 1.0;
const VELOCITY_WINDOW_MS = 100;
const VELOCITY_STALE_MS = 65;
const MAX_INERTIA_SPEED_PX_S = 3200;
const INERTIA_DECAY = 3.2;
const CLICK_SUPPRESS_MS = 350;

/** Auto-drift blending when transitioning between active scroll/drag and idle */
const DRIFT_BLEND_RATE = 6;
const MAX_FRAME_DT_S = 0.05;

type DragSample = {
  time: number;
  dx: number;
  dy: number;
};

type MotionState = {
  initialized: boolean;
  viewportWidth: number;
  viewportHeight: number;
  galleryLeft: number;
  stripSetWidth: number;
  halfStripHeight: number;
  x: number;
  yCycle: number;
  hoverTargetVx: number;
  hoverVx: number;
  pendingScrollX: number;
  pendingScrollY: number;
  inertiaVx: number;
  inertiaVy: number;
  driftBlend: number;
  isDesktopHoverMode: boolean;
  isPointerDown: boolean;
  hasDragged: boolean;
  hasPointerCapture: boolean;
  activePointerId: number | null;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  suppressClickUntil: number;
  samples: DragSample[];
};

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const useCategoryGalleryMotion = (columnCount: number) => {
  const galleryRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstStripSetRef = useRef<HTMLDivElement>(null);
  const [horizontalRepeats, setHorizontalRepeats] = useState(2);

  const stripsRef = useRef<{ even: HTMLDivElement[]; odd: HTMLDivElement[] }>({
    even: [],
    odd: [],
  });

  const stateRef = useRef<MotionState>({
    initialized: false,
    viewportWidth: 0,
    viewportHeight: 0,
    galleryLeft: 0,
    stripSetWidth: 0,
    halfStripHeight: 0,
    x: 0,
    yCycle: 0,
    hoverTargetVx: 0,
    hoverVx: 0,
    pendingScrollX: 0,
    pendingScrollY: 0,
    inertiaVx: 0,
    inertiaVy: 0,
    driftBlend: 1,
    isDesktopHoverMode: false,
    isPointerDown: false,
    hasDragged: false,
    hasPointerCapture: false,
    activePointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    suppressClickUntil: 0,
    samples: [],
  });

  // Keep cached references to even/odd strips in sync whenever repeat or column count changes
  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const allStrips = Array.from(
      track.querySelectorAll<HTMLDivElement>("[data-strip-index]"),
    );
    const even: HTMLDivElement[] = [];
    const odd: HTMLDivElement[] = [];

    for (const strip of allStrips) {
      const stripIndex = Number(strip.dataset.stripIndex);
      if (stripIndex % 2 === 0) {
        even.push(strip);
      } else {
        odd.push(strip);
      }
    }

    stripsRef.current = { even, odd };

    // Immediately sync any newly added repeat strips to the current vertical offset
    const state = stateRef.current;
    if (state.halfStripHeight > 0) {
      const p = wrapUnit(state.yCycle);
      const evenTransform = `translate3d(0, ${(-p * state.halfStripHeight).toFixed(3)}px, 0)`;
      const oddTransform = `translate3d(0, ${((p - 1) * state.halfStripHeight).toFixed(3)}px, 0)`;

      for (const strip of even) strip.style.transform = evenTransform;
      for (const strip of odd) strip.style.transform = oddTransform;
    }
  }, [horizontalRepeats, columnCount]);

  useEffect(() => {
    const gallery = galleryRef.current;
    const track = trackRef.current;
    const firstSet = firstStripSetRef.current;

    if (!gallery || !track || !firstSet) return;

    const state = stateRef.current;

    const applyTransforms = () => {
      if (state.stripSetWidth <= 0 || state.halfStripHeight <= 0) return;

      const wrappedX = wrapRange(state.x, -state.stripSetWidth, 0);
      state.x = wrappedX;

      const p = wrapUnit(state.yCycle);
      state.yCycle = p;

      track.style.transform = `translate3d(${wrappedX.toFixed(3)}px, 0, 0)`;

      const evenY = -p * state.halfStripHeight;
      const oddY = (p - 1) * state.halfStripHeight;
      const evenTransform = `translate3d(0, ${evenY.toFixed(3)}px, 0)`;
      const oddTransform = `translate3d(0, ${oddY.toFixed(3)}px, 0)`;

      const { even, odd } = stripsRef.current;
      for (let i = 0; i < even.length; i++) {
        even[i].style.transform = evenTransform;
      }
      for (let i = 0; i < odd.length; i++) {
        odd[i].style.transform = oddTransform;
      }
    };

    const measure = () => {
      const rect = gallery.getBoundingClientRect();
      const firstStrip = firstSet.querySelector<HTMLDivElement>(
        "[data-strip-index]",
      );
      const nextStripSetWidth = firstSet.offsetWidth;
      const nextHalfStripHeight = firstStrip ? firstStrip.offsetHeight / 2 : 0;

      if (nextStripSetWidth <= 0 || nextHalfStripHeight <= 0) return;

      const prevStripSetWidth = state.stripSetWidth;

      state.viewportWidth = rect.width || window.innerWidth;
      state.viewportHeight = rect.height || window.innerHeight;
      state.galleryLeft = rect.left;
      state.stripSetWidth = nextStripSetWidth;
      state.halfStripHeight = nextHalfStripHeight;

      if (!state.initialized) {
        const centeredX = (state.viewportWidth - nextStripSetWidth) / 2;
        state.x = wrapRange(centeredX, -nextStripSetWidth, 0);
        state.initialized = true;
      } else if (
        prevStripSetWidth > 0 &&
        prevStripSetWidth !== nextStripSetWidth
      ) {
        const ratio = state.x / prevStripSetWidth;
        state.x = wrapRange(ratio * nextStripSetWidth, -nextStripSetWidth, 0);
      }

      const neededRepeats = Math.max(
        2,
        Math.ceil(state.viewportWidth / nextStripSetWidth) + 1,
      );
      setHorizontalRepeats((prev) =>
        prev === neededRepeats ? prev : neededRepeats,
      );

      applyTransforms();
    };

    // Media query for desktop hover vs mobile drag
    const desktopQuery = window.matchMedia(DESKTOP_BREAKPOINT_QUERY);
    const updateMediaMode = () => {
      state.isDesktopHoverMode = desktopQuery.matches;
      if (!state.isDesktopHoverMode) {
        state.hoverTargetVx = 0;
        state.hoverVx = 0;
      }
    };
    updateMediaMode();
    desktopQuery.addEventListener("change", updateMediaMode);

    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(gallery);
    resizeObserver.observe(firstSet);

    const handleWindowResize = () => {
      measure();
    };
    window.addEventListener("resize", handleWindowResize, { passive: true });

    const shouldDragPointer = (e: PointerEvent) =>
      e.pointerType !== "mouse" || !state.isDesktopHoverMode;

    const handlePointerDown = (e: PointerEvent) => {
      if (!shouldDragPointer(e)) return;
      if (!e.isPrimary) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      state.isPointerDown = true;
      state.hasDragged = false;
      state.hasPointerCapture = false;
      state.activePointerId = e.pointerId;
      state.startX = e.clientX;
      state.startY = e.clientY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.samples.length = 0;

      // Catch the gallery immediately under the user's finger
      state.inertiaVx = 0;
      state.inertiaVy = 0;
      state.pendingScrollX = 0;
      state.pendingScrollY = 0;
      state.hoverTargetVx = 0;
      state.hoverVx = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Active drag gesture (touch, pen, or mouse on mobile viewport)
      if (state.isPointerDown && e.pointerId === state.activePointerId) {
        const now = performance.now();
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;

        if (!state.hasDragged) {
          const moved = Math.hypot(
            e.clientX - state.startX,
            e.clientY - state.startY,
          );
          if (moved >= DRAG_THRESHOLD_PX) {
            state.hasDragged = true;
            gallery.dataset.dragging = "true";
            try {
              gallery.setPointerCapture(e.pointerId);
              state.hasPointerCapture = true;
            } catch {
              // Pointer may already have been released
            }
          }
        }

        if (state.hasDragged) {
          state.x += dx;
          if (state.halfStripHeight > 0) {
            state.yCycle += (-dy * TOUCH_Y_MULTIPLIER) / state.halfStripHeight;
          }

          state.samples.push({ time: now, dx, dy });
          const cutoff = now - VELOCITY_WINDOW_MS;
          while (state.samples.length > 1 && state.samples[0].time < cutoff) {
            state.samples.shift();
          }
        }

        state.lastX = e.clientX;
        state.lastY = e.clientY;
        return;
      }

      // Desktop mouse hover horizontal panning
      if (e.pointerType === "mouse" && state.isDesktopHoverMode) {
        if (state.viewportWidth <= 0) return;

        const normalizedX = clamp(
          ((e.clientX - state.galleryLeft) / state.viewportWidth) * 2 - 1,
          -1,
          1,
        );

        state.hoverTargetVx =
          Math.abs(normalizedX) < HOVER_DEADZONE
            ? 0
            : -normalizedX * HOVER_MAX_SPEED_PX_S;
      }
    };

    const finishDrag = (e: PointerEvent, applyMomentum: boolean) => {
      if (!state.isPointerDown || e.pointerId !== state.activePointerId) return;

      const wasDragged = state.hasDragged;
      const now = performance.now();

      if (state.hasPointerCapture) {
        try {
          gallery.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore if already released
        }
      }

      delete gallery.dataset.dragging;
      state.isPointerDown = false;
      state.hasDragged = false;
      state.hasPointerCapture = false;
      state.activePointerId = null;

      if (wasDragged) {
        state.suppressClickUntil = now + CLICK_SUPPRESS_MS;

        if (applyMomentum && state.samples.length > 0) {
          const cutoff = now - VELOCITY_WINDOW_MS;
          let totalDx = 0;
          let totalDy = 0;
          let earliestTime = now;
          let latestTime = 0;

          for (let i = 0; i < state.samples.length; i++) {
            const sample = state.samples[i];
            if (sample.time >= cutoff) {
              totalDx += sample.dx;
              totalDy += sample.dy;
              if (sample.time < earliestTime) earliestTime = sample.time;
              if (sample.time > latestTime) latestTime = sample.time;
            }
          }

          // Only apply flick momentum if the finger didn't pause before lifting
          if (latestTime > 0 && now - latestTime <= VELOCITY_STALE_MS) {
            const spanS = Math.max((now - earliestTime) / 1000, 0.016);
            state.inertiaVx = clamp(
              totalDx / spanS,
              -MAX_INERTIA_SPEED_PX_S,
              MAX_INERTIA_SPEED_PX_S,
            );
            state.inertiaVy = clamp(
              (-totalDy * TOUCH_Y_MULTIPLIER) / spanS,
              -MAX_INERTIA_SPEED_PX_S,
              MAX_INERTIA_SPEED_PX_S,
            );
          }
        }
      }

      state.samples.length = 0;
    };

    const handlePointerUp = (e: PointerEvent) => finishDrag(e, true);
    const handlePointerCancel = (e: PointerEvent) => finishDrag(e, false);

    const handlePointerLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        state.hoverTargetVx = 0;
      }
    };

    const handleWindowBlur = () => {
      state.hoverTargetVx = 0;
    };

    const handleClickCapture = (e: MouseEvent) => {
      if (performance.now() < state.suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      const deltaY = normalizeWheelDelta(
        e.deltaY,
        e.deltaMode,
        state.viewportHeight || window.innerHeight,
      );
      const deltaX = normalizeWheelDelta(
        e.deltaX,
        e.deltaMode,
        state.viewportWidth || window.innerWidth,
      );

      state.pendingScrollY += deltaY * WHEEL_Y_MULTIPLIER;
      if (deltaX !== 0) {
        state.pendingScrollX += -deltaX * WHEEL_X_MULTIPLIER;
      }
    };

    gallery.addEventListener("pointerdown", handlePointerDown);
    gallery.addEventListener("pointermove", handlePointerMove);
    gallery.addEventListener("pointerleave", handlePointerLeave);
    gallery.addEventListener("click", handleClickCapture, true);
    gallery.addEventListener("dragstart", handleDragStart);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("blur", handleWindowBlur);

    let rafId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastTimestamp) / 1000, 0), MAX_FRAME_DT_S);
      lastTimestamp = now;

      if (dt > 0 && state.stripSetWidth > 0 && state.halfStripHeight > 0) {
        const isActivelyInteracting =
          state.hasDragged || Math.abs(state.pendingScrollY) > 1.5;

        // Smoothly blend continuous opposing auto-drift out during active scroll/drag
        const targetDrift = isActivelyInteracting ? 0 : 1;
        state.driftBlend +=
          (targetDrift - state.driftBlend) *
          (1 - Math.exp(-DRIFT_BLEND_RATE * dt));

        if (state.driftBlend > 0.001) {
          state.yCycle += BASE_CYCLE_SPEED * state.driftBlend * dt;
        }

        // Smooth desktop cursor-driven horizontal motion
        if (state.isDesktopHoverMode && !state.isPointerDown) {
          const hoverAlpha = 1 - Math.exp(-HOVER_SMOOTHING * dt);
          state.hoverVx += (state.hoverTargetVx - state.hoverVx) * hoverAlpha;
          if (Math.abs(state.hoverVx) < 0.25 && state.hoverTargetVx === 0) {
            state.hoverVx = 0;
          } else {
            state.x += state.hoverVx * dt;
          }
        }

        // Smooth wheel / trackpad damping
        if (
          Math.abs(state.pendingScrollY) > 0.05 ||
          Math.abs(state.pendingScrollX) > 0.05
        ) {
          const wheelAlpha = 1 - Math.exp(-WHEEL_DAMPING * dt);

          const stepY = state.pendingScrollY * wheelAlpha;
          state.pendingScrollY -= stepY;
          if (Math.abs(state.pendingScrollY) < 0.05) state.pendingScrollY = 0;
          state.yCycle += stepY / state.halfStripHeight;

          const stepX = state.pendingScrollX * wheelAlpha;
          state.pendingScrollX -= stepX;
          if (Math.abs(state.pendingScrollX) < 0.05) state.pendingScrollX = 0;
          state.x += stepX;
        }

        // Smooth mobile/touch drag inertia after release
        if (
          !state.isPointerDown &&
          (Math.abs(state.inertiaVx) > 1 || Math.abs(state.inertiaVy) > 1)
        ) {
          const decay = Math.exp(-INERTIA_DECAY * dt);
          const avgFactor = (1 - decay) / INERTIA_DECAY;

          state.x += state.inertiaVx * avgFactor;
          state.yCycle += (state.inertiaVy * avgFactor) / state.halfStripHeight;

          state.inertiaVx *= decay;
          state.inertiaVy *= decay;

          if (Math.abs(state.inertiaVx) < 1) state.inertiaVx = 0;
          if (Math.abs(state.inertiaVy) < 1) state.inertiaVy = 0;
        }

        applyTransforms();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      desktopQuery.removeEventListener("change", updateMediaMode);
      window.removeEventListener("resize", handleWindowResize);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("blur", handleWindowBlur);
      gallery.removeEventListener("pointerdown", handlePointerDown);
      gallery.removeEventListener("pointermove", handlePointerMove);
      gallery.removeEventListener("pointerleave", handlePointerLeave);
      gallery.removeEventListener("click", handleClickCapture, true);
      gallery.removeEventListener("dragstart", handleDragStart);
      delete gallery.dataset.dragging;
    };
  }, []);

  return {
    galleryRef,
    trackRef,
    firstStripSetRef,
    horizontalRepeats,
  };
};
