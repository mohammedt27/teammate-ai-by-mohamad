import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { defaultLanguage, type Language } from "@/components/landing/content";

const STORAGE_KEY = "teammate-ai:language";
const COOKIE_NAME = "teammate_ai_lang";
const QUERY_KEY = "lang";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function isLanguage(value: string | null | undefined): value is Language {
  return value === "ar" || value === "en";
}

/** `?lang=` overrides the saved preference so a specific language can be shared. */
export function resolveInitialLanguage(): Language {
  if (typeof window === "undefined") return defaultLanguage;

  const fromQuery = new URLSearchParams(window.location.search).get(QUERY_KEY);
  if (isLanguage(fromQuery)) return fromQuery;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // Private browsing / disabled storage — fall through to the cookie.
  }

  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${COOKIE_NAME}=`))
    ?.split("=")[1];
  if (isLanguage(cookie)) return cookie;

  return defaultLanguage;
}

function applyDocumentLanguage(language: Language) {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
}

function persistLanguage(language: Language) {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Ignore storage failures; the cookie can still keep the preference.
  }
  document.cookie = `${COOKIE_NAME}=${language}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; samesite=lax`;

  // Keep an explicit `?lang=` override in sync with the user's latest choice.
  if (new URLSearchParams(window.location.search).has(QUERY_KEY)) {
    const url = new URL(window.location.href);
    url.searchParams.set(QUERY_KEY, language);
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
}

// Default keeps components (including route error boundaries and tests) usable
// outside a mounted LanguageProvider without hijacking the document direction.
const defaultContext: LanguageContextValue = {
  language: defaultLanguage,
  setLanguage: () => {},
  toggleLanguage: () => {},
};

const LanguageContext = createContext<LanguageContextValue>(defaultContext);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Start with the SSR default to avoid a hydration mismatch, then restore the
  // visitor's preference on mount.
  const [language, setLanguageState] = useState<Language>(defaultLanguage);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLanguageState(resolveInitialLanguage());
    setReady(true);
  }, []);

  useEffect(() => {
    applyDocumentLanguage(language);
    if (ready) persistLanguage(language);
  }, [language, ready]);

  const setLanguage = useCallback((next: Language) => setLanguageState(next), []);
  const toggleLanguage = useCallback(
    () => setLanguageState((current) => (current === "ar" ? "en" : "ar")),
    [],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, toggleLanguage }),
    [language, setLanguage, toggleLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
