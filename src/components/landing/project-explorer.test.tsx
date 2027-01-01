import { Suspense } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectWithContext } from "@/lib/product/types";

const usePublicProjects = vi.fn();

vi.mock("@/lib/product/hooks", () => ({
  usePublicProjects: () => usePublicProjects(),
  usePublicStats: () => ({ data: { ok: false, code: "not_configured" } }),
}));

import { ProjectExplorer } from "./project-explorer";

const liveProject: ProjectWithContext = {
  project: {
    id: "proj-1",
    owner_id: "owner-1",
    title: "Campus Recycling Map",
    summary: "A real student project mapping recycling points across campus.",
    category: "green",
    required_skills: ["React", "GIS"],
    status: "recruiting",
    max_members: 4,
    cover_url: "",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  ownerName: "Real Owner",
  memberCount: 2,
  isMember: false,
  hasApplied: false,
  canReview: false,
};

describe("ProjectExplorer", () => {
  beforeEach(() => {
    usePublicProjects.mockReset();
  });

  it("renders real Supabase projects without demonstration labels", () => {
    usePublicProjects.mockReturnValue({
      isPending: false,
      data: { ok: true, data: [liveProject] },
    });

    render(
      <Suspense fallback={null}>
        <ProjectExplorer language="en" />
      </Suspense>,
    );

    expect(screen.getByText("Campus Recycling Map")).toBeInTheDocument();
    expect(
      screen.getByText("A real student project mapping recycling points across campus."),
    ).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("2/4 members")).toBeInTheDocument();
    expect(screen.queryByText(/demonstration/i)).not.toBeInTheDocument();
  });

  it("shows an honest notice when live projects cannot be loaded", () => {
    usePublicProjects.mockReturnValue({
      isPending: false,
      data: { ok: false, code: "not_configured" },
    });

    render(
      <Suspense fallback={null}>
        <ProjectExplorer language="en" />
      </Suspense>,
    );

    expect(screen.getByText(/could not be loaded/i)).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });
});
