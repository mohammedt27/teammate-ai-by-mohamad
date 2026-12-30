import { useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

/**
 * 06. Fluid Page Transitions — applies a smooth, non-blocking cinematic
 * entrance animation whenever the active pathname changes.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div key={pathname} className="page-transition-stage">
      {children}
    </div>
  );
}
