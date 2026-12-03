import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  HeroTypography,
  SIGNATURE_PHRASES,
  SignatureTypography,
} from "./living-typography";

describe("Living typography", () => {
  it("preserves the three exact signature phrases", () => {
    expect(SIGNATURE_PHRASES).toEqual([
      "ONE IDEA.",
      "MANY MINDS.",
      "LIMITLESS POSSIBILITIES.",
    ]);
  });

  it("keeps the Arabic hero accessible without splitting Arabic letters", () => {
    render(<HeroTypography headline="لا تبنِ مشروعك" emphasis="وحدك." language="ar" />);

    expect(screen.getByRole("heading", { name: "لا تبنِ مشروعك وحدك." })).toBeInTheDocument();
    expect(document.querySelectorAll(".hero-title-letter")).toHaveLength(0);
    expect(document.querySelectorAll(".hero-title-word")).toHaveLength(4);
  });

  it("keeps every signature phrase available in both language layouts", () => {
    const { rerender } = render(<SignatureTypography language="ar" />);
    expect(
      Array.from(document.querySelectorAll(".signature-line"), (line) => line.textContent),
    ).toEqual(SIGNATURE_PHRASES);

    rerender(<SignatureTypography language="en" />);
    expect(
      Array.from(document.querySelectorAll(".signature-line"), (line) => line.textContent),
    ).toEqual(SIGNATURE_PHRASES);
  });
});
