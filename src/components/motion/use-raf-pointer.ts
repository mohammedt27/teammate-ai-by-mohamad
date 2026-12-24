import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

interface PointerSample {
  clientX: number;
  clientY: number;
  pointerType: string;
}

/**
 * Coalesces bursty pointermove events into at most one handler run per frame.
 * Pointer-reactive surfaces read layout (getBoundingClientRect) and write CSS
 * custom properties; running that once per frame instead of once per native
 * event avoids layout thrash on high polling-rate mice and trackpads.
 */
export function useRafPointerMove(
  handler: (sample: PointerSample) => void,
  onLeave?: () => void,
) {
  const handlerRef = useRef(handler);
  const leaveRef = useRef(onLeave);
  handlerRef.current = handler;
  leaveRef.current = onLeave;

  const frameRef = useRef(0);
  const pendingRef = useRef<PointerSample | null>(null);

  useEffect(
    () => () => {
      if (frameRef.current !== 0) window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    },
    [],
  );

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    pendingRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      pointerType: event.pointerType,
    };
    if (frameRef.current !== 0) return;
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = 0;
      const sample = pendingRef.current;
      if (sample) handlerRef.current(sample);
    });
  }, []);

  const onPointerLeave = useCallback(() => {
    if (frameRef.current !== 0) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    pendingRef.current = null;
    leaveRef.current?.();
  }, []);

  return { onPointerMove, onPointerLeave };
}
