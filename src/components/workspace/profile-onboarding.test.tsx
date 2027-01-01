import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Profile } from "@/lib/product/types";

const mutate = vi.fn();

vi.mock("@/lib/product/hooks", () => ({
  useProductSession: () => ({ userId: "user-1" }),
  useSaveProfile: () => ({
    mutate,
    isPending: false,
    isError: false,
    data: undefined,
  }),
}));

import { ProfileOnboarding } from "./profile-onboarding";

const baseProfile: Profile = {
  id: "user-1",
  display_name: "Existing User",
  bio: "",
  university: "",
  major: "",
  skills: [],
  interests: [],
  language: "en",
  profile_role: "collaborator",
  avatar_url: "",
  project_idea: "",
  looking_for: "",
  portfolio_url: "",
  onboarding_completed: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("ProfileOnboarding", () => {
  beforeEach(() => {
    mutate.mockReset();
  });

  it("asks whether the user owns a project or wants to join someone, then saves the choice", () => {
    render(<ProfileOnboarding language="en" profile={null} />);

    expect(
      screen.getByRole("heading", {
        name: /Are you the project owner, or do you want to work with someone else\?/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /I own a project/i }));
    expect(screen.queryByText(/Are you the project owner/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Display name"), {
      target: { value: "Alex Johnson" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save profile/i }));

    expect(mutate).toHaveBeenCalledTimes(1);
    expect(mutate.mock.calls[0]?.[0]).toMatchObject({
      display_name: "Alex Johnson",
      profile_role: "owner",
      onboarding_completed: true,
      language: "en",
    });
  });

  it("lets users pick the teammate option and change their choice", () => {
    render(<ProfileOnboarding language="en" profile={null} />);
    fireEvent.click(screen.getByRole("button", { name: /I want to work with someone else/i }));
    expect(screen.getByText("Looking for a team")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Change choice/i }));
    expect(screen.getByRole("heading", { name: /Are you the project owner/i })).toBeInTheDocument();
  });

  it("prefills returned users who already chose a role", () => {
    render(<ProfileOnboarding language="en" profile={baseProfile} editing />);
    expect(screen.queryByText(/Are you the project owner/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Display name")).toHaveValue("Existing User");
  });
});
