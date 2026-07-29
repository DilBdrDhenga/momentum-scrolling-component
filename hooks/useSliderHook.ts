import { SliderItems } from "@/data/sliderItems";
import { useCallback, useEffect, useRef } from "react";

const DRAG_SPEED = 2.2;
/** Triple the reel for seamless wrap (images are optimized via next/image). */
const LOOP_COPIES = 3;

export default function useSliderHook() {
  const reelRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStartPos = useRef(0);
  const startX = useRef<number | null>(null);
  const positionRef = useRef(0);
  const setWidthRef = useRef(0);

  const velocityRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const momentumRef = useRef<number | null>(null);

  // Stop the momentum of the slider
  const stopMomentum = useCallback(() => {
    // If the momentum is not null, cancel the animation frame
    if (momentumRef.current !== null) {
      cancelAnimationFrame(momentumRef.current);
      momentumRef.current = null;
    }
  }, []);

  // Create the infinite items for the slider
  const infiniteItems = Array.from(
    { length: LOOP_COPIES },
    () => SliderItems,
  ).flat();

  // Measure the width of the slider
  const measureSetWidth = useCallback(() => {
    // If the reel is not found, return 0
    if (!reelRef.current) return 0;
    return reelRef.current.scrollWidth / LOOP_COPIES;
  }, []);

  // Apply the transform to the slider
  const applyTransform = useCallback((x: number) => {
    // Set the position of the slider
    positionRef.current = x;
    // If the reel is found, apply the transform to the slider
    if (reelRef.current) {
      reelRef.current.style.transform = `translate3d(${x}px, 0, 0)`;
    }
  }, []);

  // Wrap the position of the slider
  const wrapPosition = useCallback(
    (currentPosition: number, shouldUpdateDragStart = true) => {
      const width = setWidthRef.current;
      if (!width) return currentPosition;

      let newPosition = currentPosition;

      // Middle-set loop: start at -width; wrap at 0 and -2*width
      if (currentPosition <= -width * 2) {
        newPosition = currentPosition + width;
        if (shouldUpdateDragStart) {
          dragStartPos.current += width;
        }
      } else if (currentPosition >= 0) {
        newPosition = currentPosition - width;
        if (shouldUpdateDragStart) {
          dragStartPos.current -= width;
        }
      }

      return newPosition;
    },
    [],
  );

  // Run the momentum of the slider
  const runMomentum = useCallback(() => {
    const friction = 0.94;
    const minVelocity = 0.02;

    // Step function to run the momentum of the slider
    const step = () => {
      // If the velocity is less than the minimum velocity, stop the momentum
      if (Math.abs(velocityRef.current) < minVelocity) {
        momentumRef.current = null;
        return;
      }
      // Wrap the position of the slider
      const newPosition = wrapPosition(
        positionRef.current + velocityRef.current * 16,
        false,
      );
      // Apply the transform to the slider
      applyTransform(newPosition);
      // Multiply the velocity by the friction
      velocityRef.current *= friction;
      // Request the animation frame to run the step function
      momentumRef.current = requestAnimationFrame(step);
    };

    // Stop the momentum of the slider
    stopMomentum();
    // Request the animation frame to run the step function
    momentumRef.current = requestAnimationFrame(step);
  }, [applyTransform, wrapPosition, stopMomentum]);

  // Center on first loop set; remeasure on resize
  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;

    const init = () => {
      // Measure the width of the slider
      setWidthRef.current = measureSetWidth();
      // Apply the transform to the slider
      applyTransform(-setWidthRef.current);
    };

    init();

    const ro = new ResizeObserver(() => {
      // Measure the width of the slider
      const prevWidth = setWidthRef.current;
      // Measure the width of the slider
      const nextWidth = measureSetWidth();
      setWidthRef.current = nextWidth;
      if (prevWidth > 0 && nextWidth > 0) {
        const ratio = nextWidth / prevWidth;
        applyTransform(positionRef.current * ratio);
      }
    });
    ro.observe(reel);

    return () => ro.disconnect();
  }, [applyTransform, measureSetWidth]);

  // On pointer down of the slider
  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      stopMomentum(); // cancel any in-flight momentum if user grabs mid-glide
      isDragging.current = true;
      startX.current = e.clientX;
      dragStartPos.current = positionRef.current;
      lastXRef.current = e.clientX;
      lastTimeRef.current = performance.now();
      velocityRef.current = 0;
      if (reelRef.current) {
        reelRef.current.style.transition = "none";
      }
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    [stopMomentum],
  );

  // On pointer move of the slider
  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current || startX.current === null) return;

      const now = performance.now();
      const dt = now - lastTimeRef.current;
      if (dt > 0) {
        velocityRef.current =
          ((e.clientX - lastXRef.current) / dt) * DRAG_SPEED;
      }
      lastXRef.current = e.clientX;
      lastTimeRef.current = now;

      const dx = (e.clientX - startX.current) * DRAG_SPEED;
      let newPosition = dragStartPos.current + dx;
      newPosition = wrapPosition(newPosition, true);
      applyTransform(newPosition);
    },
    [applyTransform, wrapPosition],
  );

  // On pointer up of the slider
  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      isDragging.current = false;
      startX.current = null;
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      if (Math.abs(velocityRef.current) > 0.02) {
        runMomentum();
      }
    },
    [runMomentum],
  );

  // Jump to the slide of the slider
  const jumpToSlide = useCallback(
    (index: number) => {
      if (!reelRef.current) return;
      const firstChild = reelRef.current.children[0] as HTMLElement | undefined;
      if (!firstChild) return;
      const itemWidth = firstChild.offsetWidth + 24;
      // Jump within the middle copy
      const target = -setWidthRef.current - index * itemWidth;
      reelRef.current.style.transition = "transform 0.35s ease-out";
      applyTransform(target);
      window.setTimeout(() => {
        if (reelRef.current) reelRef.current.style.transition = "none";
      }, 350);
    },
    [applyTransform],
  );

  return {
    reelRef,
    infiniteItems,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    jumpToSlide,
  };
}
