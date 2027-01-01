import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { WifiOff } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { installGlobalErrorTracking, trackError, trackEvent } from "../lib/telemetry";
import { absoluteUrl, alternateLinks, imageMeta } from "@/lib/seo";
import { FullscreenProvider, PageTransition, SystemAwakening } from "@/components/motion";
import { AuthProvider } from "@/components/auth/auth-provider";
import { isLanguage, LanguageProvider, useLanguage } from "@/components/language/language-provider";
import type { Language } from "@/components/landing/content";

const statusCopy = {
  ar: {
    notFoundTitle: "الصفحة غير موجودة",
    notFoundHeading: "لم نعثر على هذه الصفحة",
    notFoundText:
      "ربما تم نقل الصفحة أو لم تعد متاحة. يمكنك العودة إلى الرئيسية ومتابعة الاستكشاف.",
    errorHeading: "تعذّر تحميل هذه الصفحة",
    errorText: "حدث خطأ غير متوقع. جرّب إعادة المحاولة أو العودة إلى الرئيسية.",
    tryAgain: "إعادة المحاولة",
    goHome: "العودة إلى الرئيسية",
  },
  en: {
    notFoundTitle: "Page not found",
    notFoundHeading: "We couldn't find this page",
    notFoundText: "The page you're looking for doesn't exist or has been moved.",
    errorHeading: "This page didn't load",
    errorText: "Something went wrong on our end. You can try refreshing or head back home.",
    tryAgain: "Try again",
    goHome: "Go home",
  },
} satisfies Record<Language, Record<string, string>>;

/** Works inside LanguageProvider and in standalone error boundaries. */
function useStatusLanguage(): Language {
  const { language } = useLanguage();
  if (typeof document === "undefined") return language;
  return isLanguage(document.documentElement.lang) ? document.documentElement.lang : language;
}

function NotFoundComponent() {
  const t = statusCopy[useStatusLanguage()];
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 dir="ltr" className="text-7xl font-bold text-foreground">
          404
        </h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t.notFoundHeading}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.notFoundText}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.goHome}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const t = statusCopy[useStatusLanguage()];
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
    trackError(error, "manual");
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t.errorHeading}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.errorText}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.tryAgain}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t.goHome}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#0B1020" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "TEAMMATE AI" },
      { title: "TEAMMATE AI" },
      {
        name: "description",
        content:
          "اكتشف زملاء يشاركونك طموحك، كوّن فريقك، وحوّل أفكارك إلى مشاريع حقيقية مع TEAMMATE AI.",
      },
      {
        name: "author",
        content:
          "Mohammed Tareq & Mumin Mohammed — Co-Founders and Original Creators of TEAMMATE AI",
      },
      {
        name: "copyright",
        content:
          "© 2026 TEAMMATE AI. All Rights Reserved. Co-Founded, Created, Designed & Developed by Mohammed Tareq & Mumin Mohammed.",
      },
      { property: "og:title", content: "TEAMMATE AI — لا تبنِ مشروعك وحدك" },
      {
        property: "og:description",
        content: "منصة تجمع الطلاب والمطورين والمبتكرين لاكتشاف المشاريع وتكوين فرق متكاملة.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_IQ" },
      { property: "og:locale:alternate", content: "en_US" },
      ...imageMeta(),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;450;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "sitemap", href: absoluteUrl("/sitemap.xml") },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      ...alternateLinks("/"),
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function OfflineBanner() {
  const { language } = useLanguage();
  const [offline, setOffline] = useState(
    typeof navigator === "undefined" ? false : !navigator.onLine,
  );
  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);
  if (!offline) return null;
  return (
    <div className="offline-banner" role="status" dir={language === "ar" ? "rtl" : "ltr"}>
      <WifiOff size={14} />
      {language === "ar"
        ? "أنت غير متصل بالإنترنت — تُعرض البيانات المحفوظة وقد يتعذر إرسال التغييرات."
        : "You are offline — cached data is shown and changes may fail to send."}
    </div>
  );
}

function Telemetry() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => installGlobalErrorTracking(), []);

  useEffect(() => {
    if (!pathname) return;
    trackEvent("page_view", {}, pathname);
  }, [pathname]);

  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <FullscreenProvider>
            <SystemAwakening />
            <Telemetry />
            <OfflineBanner />
            <PageTransition>
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
            </PageTransition>
            <Toaster position="top-center" richColors closeButton />
          </FullscreenProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
