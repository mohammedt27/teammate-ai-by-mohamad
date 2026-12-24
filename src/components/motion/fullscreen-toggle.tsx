import { Suspense, useState } from "react";
import { Maximize, Minimize, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/lazy-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFullscreen } from "./fullscreen-provider";
import { Magnetic } from "./magnetic";
import { ReactiveGlass } from "./reactive-glass";

/**
 * Minimal navigation bar toggle for native immersive fullscreen mode.
 * Integrates with Reactive Glass and Magnetic Elements, syncs with browser
 * fullscreen state, and offers standalone Home Screen guidance when the
 * browser does not support native Fullscreen API.
 */
export function FullscreenToggle({ language }: { language: "ar" | "en" }) {
  const { isFullscreen, isSupported, isStandalone, toggleFullscreen } = useFullscreen();
  const [pwaDialogOpen, setPwaDialogOpen] = useState(false);
  const [pwaDialogShown, setPwaDialogShown] = useState(false);
  const ar = language === "ar";

  const label = isFullscreen
    ? ar
      ? "الخروج من وضع ملء الشاشة"
      : "Exit Fullscreen"
    : isStandalone
      ? ar
        ? "وضع التطبيق المستقل نشط"
        : "Standalone App Mode Active"
      : ar
        ? "وضع ملء الشاشة"
        : "Enter Fullscreen";

  const shortcutHint = isFullscreen
    ? ar
      ? "أو اضغط Esc للخروج"
      : "or press Esc"
    : !isSupported && !isStandalone
      ? ar
        ? "أضف للشاشة الرئيسية"
        : "Add to Home Screen"
      : null;

  const handleClick = async () => {
    if (isStandalone && !isSupported) {
      return;
    }
    const outcome = await toggleFullscreen();
    if (outcome === "unsupported") {
      setPwaDialogShown(true);
      setPwaDialogOpen(true);
    }
  };

  return (
    <>
      <TooltipProvider delayDuration={180}>
        <Tooltip>
          <Magnetic strength={5} className="fullscreen-magnetic">
            <ReactiveGlass className="fullscreen-glass-wrap">
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className={`fullscreen-toggle-btn ${isFullscreen ? "is-active" : ""}`}
                  aria-label={label}
                  aria-pressed={isFullscreen}
                  onClick={() => void handleClick()}
                >
                  {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
                </Button>
              </TooltipTrigger>
            </ReactiveGlass>
          </Magnetic>
          <TooltipContent
            side="bottom"
            className="fullscreen-tooltip"
            dir={ar ? "rtl" : "ltr"}
          >
            <span>{label}</span>
            {shortcutHint && <span className="fullscreen-tooltip-hint">{shortcutHint}</span>}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {pwaDialogShown && (
        <Suspense fallback={null}>
          <Dialog open={pwaDialogOpen} onOpenChange={setPwaDialogOpen}>
            <DialogContent className="preview-dialog" dir={ar ? "rtl" : "ltr"}>
              <span className="feature-icon">
                <Smartphone />
              </span>
              <DialogTitle>
                {ar ? "تجربة تطبيق كاملة عبر الشاشة الرئيسية" : "Standalone Fullscreen Experience"}
              </DialogTitle>
              <DialogDescription>
                {ar
                  ? "متصفحك الحالي لا يدعم وضع ملء الشاشة المباشر. يمكنك تشغيل TEAMMATE AI كتطبيق مستقل بملء الشاشة عبر قائمة المشاركة ثم اختيار «إضافة إلى الشاشة الرئيسية»."
                  : "Your current browser does not support native fullscreen. You can launch TEAMMATE AI as a dedicated standalone fullscreen app via the browser Share menu → Add to Home Screen."}
              </DialogDescription>
              <Button variant="hero" onClick={() => setPwaDialogOpen(false)}>
                {ar ? "حسناً" : "Got it"}
              </Button>
            </DialogContent>
          </Dialog>
        </Suspense>
      )}
    </>
  );
}