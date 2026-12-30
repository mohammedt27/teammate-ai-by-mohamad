import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LanguageProvider, resolveInitialLanguage, useLanguage } from "./language-provider";

describe("LanguageProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.cookie = "teammate_ai_lang=; path=/; max-age=0";
    window.history.replaceState(null, "", "/");
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("defaults to Arabic RTL and persists an English choice across remounts", () => {
    const first = renderHook(() => useLanguage(), { wrapper: LanguageProvider });
    expect(first.result.current.language).toBe("ar");

    act(() => first.result.current.toggleLanguage());
    expect(first.result.current.language).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(window.localStorage.getItem("teammate-ai:language")).toBe("en");
    expect(document.cookie).toContain("teammate_ai_lang=en");
    first.unmount();

    const second = renderHook(() => useLanguage(), { wrapper: LanguageProvider });
    expect(second.result.current.language).toBe("en");
  });

  it("lets an explicit ?lang= override the saved preference", () => {
    window.localStorage.setItem("teammate-ai:language", "en");
    window.history.replaceState(null, "", "/?lang=ar#projects");
    expect(resolveInitialLanguage()).toBe("ar");

    const { result } = renderHook(() => useLanguage(), { wrapper: LanguageProvider });
    expect(result.current.language).toBe("ar");

    act(() => result.current.setLanguage("en"));
    expect(new URLSearchParams(window.location.search).get("lang")).toBe("en");
    expect(window.location.hash).toBe("#projects");
  });

  it("falls back to the cookie when localStorage is unavailable", () => {
    document.cookie = "teammate_ai_lang=en; path=/";
    const storage = window.localStorage;
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: () => {
          throw new Error("blocked");
        },
        setItem: () => {
          throw new Error("blocked");
        },
      },
    });
    try {
      expect(resolveInitialLanguage()).toBe("en");
    } finally {
      Object.defineProperty(window, "localStorage", { configurable: true, value: storage });
    }
  });
});
