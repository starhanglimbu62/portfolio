import { Link, useLocation } from "react-router-dom";

import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { ProjectIndex } from "../components/ProjectIndex";
import { SectionHeading } from "../components/SectionHeading";
import { SocialLinks } from "../components/SocialLinks";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { useApi } from "../hooks/useApi";
import { useSeo } from "../hooks/useSeo";
import { ApiError } from "../lib/api";
import type {
  PaginatedResponse,
  Profile,
  ProjectSummary,
  SkillCategory,
  SocialLink,
} from "../types/api";

export function HomePage() {
  const { pathname } = useLocation();
  useSeo({
    title: "Home | Star Hang Limbu",
    description: "Backend and full-stack engineering portfolio.",
    canonical: pathname,
  });

  const profile = useApi<Profile>("/api/profile/");
  const projects = useApi<PaginatedResponse<ProjectSummary>>(
    "/api/projects/?featured=true&page_size=9",
  );
  const skills = useApi<SkillCategory[]>("/api/skill-categories/");
  const socialLinks = useApi<SocialLink[]>("/api/social-links/");

  if (profile.isLoading || projects.isLoading || skills.isLoading || socialLinks.isLoading) {
    return (
      <main id="main" tabIndex={-1}>
        <LoadingState label="Loading portfolio" />
      </main>
    );
  }

  const profileError = profile.error;
  if (profileError) {
    if (!(profileError instanceof ApiError && profileError.status === 404)) {
      return (
        <main id="main" tabIndex={-1}>
          <h1 tabIndex={-1}>Home</h1>
          <ErrorState message="Profile could not be loaded." onRetry={profile.retry} />
        </main>
      );
    }

    return (
      <main id="main" tabIndex={-1}>
        <h1 tabIndex={-1}>Home</h1>
        <EmptyState
          title="Profile not available"
          message="Profile information has not been configured yet."
        />
      </main>
    );
  }

  if (!profile.data) {
    return (
      <main id="main" tabIndex={-1}>
        <h1 tabIndex={-1}>Home</h1>
        <EmptyState
          title="Profile not available"
          message="Profile information has not been configured yet."
        />
      </main>
    );
  }

  const data = profile.data;
  const skillSummary = skills.data?.flatMap((category) =>
    category.skills.map((skill) => skill.name),
  ) ?? [];

  return (
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <div className="hero__identity">
          <p className="eyebrow">{data.location}</p>
          <h1 tabIndex={-1}>{data.display_name}</h1>
          {data.headline ? <p className="hero__headline">{data.headline}</p> : null}
          {data.hero_intro ? <p className="hero__intro">{data.hero_intro}</p> : null}
          {data.availability.note ? (
            <p className="availability">
              <span aria-hidden="true" className="availability__dot" />
              {data.availability.note}
            </p>
          ) : null}
          <div className="hero__actions">
            <Link className="primary-link" to="/projects">
              View work
              <ArrowUpRight />
            </Link>
            <Link className="text-link" to="/contact">
              Contact
            </Link>
          </div>
          <SocialLinks links={socialLinks.data ?? []} />
        </div>
      </section>

      <section className="page-section">
        <SectionHeading
          action={<Link to="/projects">View all work</Link>}
          label="Selected work"
          title="Selected work"
        />
        {projects.error ? (
          <ErrorState message="Projects could not be loaded." onRetry={projects.retry} />
        ) : (
          <ProjectIndex projects={projects.data?.results ?? []} />
        )}
      </section>

      <section className="page-section about-teaser">
        <SectionHeading label="About" title="About" />
        {data.about ? <p className="prose">{data.about}</p> : (
          <EmptyState title="About not available" message="A profile biography has not been added yet." />
        )}
        {skills.error ? (
          <ErrorState message="Skills could not be loaded." onRetry={skills.retry} />
        ) : skillSummary.length ? (
          <p className="skill-summary">{skillSummary.join(" · ")}</p>
        ) : (
          <EmptyState title="No skills yet" message="Skills have not been added yet." />
        )}
      </section>
    </main>
  );
}
