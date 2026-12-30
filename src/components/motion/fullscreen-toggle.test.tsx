import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FullscreenProvider } from "./fullscreen-provider";
import { FullscreenToggle } from "./fullscreen-toggle";

describe("Immersive Fullscreen Mode", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      value: null,
    });
  });

  it("never activates fullscreen automatically on mount and exposes bilingual labels", () => {
    const requestSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document.documentElement, "requestFullscreen", {
      configurable: true,
      value: requestSpy,
    });

    const { rerender } = render(
      <FullscreenProvider>
        <FullscreenToggle language="ar" />
      </FullscreenProvider>,
    );

    expect(requestSpy).not.toHaveBeenCalled();
    const arButton = screen.getByRole("button", { name: "وضع ملء الشاشة" });
    expect(arButton).toHaveAttribute("aria-pressed", "false");

    rerender(
      <FullscreenProvider>
        <FullscreenToggle language="en" />
      </FullscreenProvider>,
    );
    expect(screen.getByRole("button", { name: "Enter Fullscreen" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("syncs button state with browser fullscreenchange events", async () => {
    render(
      <FullscreenProvider>
        <FullscreenToggle language="en" />
      </FullscreenProvider>,
    );

    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      value: document.documentElement,
    });
    fireEvent(document, new Event("fullscreenchange"));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Exit Fullscreen" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });

    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      value: null,
    });
    fireEvent(document, new Event("fullscreenchange"));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Enter Fullscreen" })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    });
  });

  it("offers standalone home-screen guidance when native fullscreen is unsupported", async () => {
    Object.defineProperty(document.documentElement, "requestFullscreen", {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(document.documentElement, "webkitRequestFullscreen", {
      configurable: true,
      value: undefined,
    });

    render(
      <FullscreenProvider>
        <FullscreenToggle language="en" />
      </FullscreenProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enter Fullscreen" }));

    await waitFor(() => {
      expect(screen.getByText("Standalone Fullscreen Experience")).toBeInTheDocument();
    });
  });
});
