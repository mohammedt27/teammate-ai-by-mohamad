"use client";

import { lazy } from "react";

/**
 * Lazily-loaded dialog primitives.
 *
 * The Radix Dialog runtime (focus scope, scroll lock, portal, animations) is
 * only needed once a user actually opens a dialog. Importing from this module
 * keeps it out of the landing page's critical path; consumers must wrap the
 * usage in `<Suspense fallback={null}>` and mount it only after a dialog has
 * been opened for the first time.
 */
const dialogModule = () => import("./dialog");

export const Dialog = lazy(() => dialogModule().then((m) => ({ default: m.Dialog })));
export const DialogTrigger = lazy(() =>
  dialogModule().then((m) => ({ default: m.DialogTrigger })),
);
export const DialogClose = lazy(() => dialogModule().then((m) => ({ default: m.DialogClose })));
export const DialogOverlay = lazy(() =>
  dialogModule().then((m) => ({ default: m.DialogOverlay })),
);
export const DialogContent = lazy(() =>
  dialogModule().then((m) => ({ default: m.DialogContent })),
);
export const DialogHeader = lazy(() => dialogModule().then((m) => ({ default: m.DialogHeader })));
export const DialogFooter = lazy(() => dialogModule().then((m) => ({ default: m.DialogFooter })));
export const DialogTitle = lazy(() => dialogModule().then((m) => ({ default: m.DialogTitle })));
export const DialogDescription = lazy(() =>
  dialogModule().then((m) => ({ default: m.DialogDescription })),
);

let warmed = false;

/**
 * Warm the dialog chunk during browser idle time so the first dialog opens
 * instantly while still staying off the initial critical path.
 */
export function prefetchDialog() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  void import("./dialog");
}
