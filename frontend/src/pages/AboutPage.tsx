import { useLocation } from "react-router-dom";

import { EmptyState } from "../components/EmptyState";
import { LoadingState } from "../components/LoadingState";
import { SectionHeading } from "../components/SectionHeading";
import { Timeline } from "../components/Timeline";
import { useApi } from "../hooks/useApi";
import { useSeo } from "../hooks/useSeo";
import { ErrorState } from "../components/ErrorState";
import { ApiError } from "../lib/api";
import type { Education, Experience, Profile, SkillCategory } from "../types/api";

export function AboutPage() {
  const { pathname } = useLocation();
  useSeo({
    title: "About | Star Hang Limbu",
    description: "About Star Hang Limbu and his engineering focus.",
    canonical: pathname,
  });

  const profile = useApi<Profile>("/api/profile/");
  const skills = useApi<SkillCategory[]>("/api/skill-categories/");
  const education = useApi<Education[]>("/api/education/");
  const experience = useApi<Experience[]>("/api/experience/");

  if (
    profile.isLoading ||
    skills.isLoading ||
    education.isLoading ||
    experience.isLoading
  ) {
    return (
      <main id="main" tabIndex={-1}>
        <LoadingState label="Loading about" />
      </main>
    );
  }

  if (
    profile.error &&
    !(profile.error instanceof ApiError && profile.error.status === 404)
  ) {
    return (
      <main id="main" tabIndex={-1}>
        <h1 tabIndex={-1}>About</h1>
        <ErrorState message="Profile could not be loaded." onRetry={profile.retry} />
      </main>
    );
  }

  if (!profile.data) {
    return (
      <main id="main" tabIndex={-1}>
        <h1 tabIndex={-1}>About</h1>
        <EmptyState
          title="Profile not available"
          message="Profile information has not been configured yet."
        />
      </main>
    );
  }

  const data = profile.data;
  const skillCategories = skills.data ?? [];
  const educationData = education.data ?? [];
  const experienceData = experience.data ?? [];

  return (
    <main id="main" tabIndex={-1}>
      <section className="page-title page-section">
        <p className="eyebrow">About</p>
        <h1 tabIndex={-1}>About</h1>
      </section>

      <section className="page-section about-content">
        {data.about ? <p className="prose prose--lead">{data.about}</p> : (
          <EmptyState title="Biography not available" message="A profile biography has not been added yet." />
        )}
        <div className="about-grid">
          {data.philosophy ? (
            <article>
              <p className="eyebrow">Philosophy</p>
              <p>{data.philosophy}</p>
            </article>
          ) : null}
          {data.current_focus ? (
            <article>
              <p className="eyebrow">Current focus</p>
              <p>{data.current_focus}</p>
            </article>
          ) : null}
          {data.career_interests ? (
            <article>
              <p className="eyebrow">Career interests</p>
              <p>{data.career_interests}</p>
            </article>
          ) : null}
        </div>
      </section>

      <section className="page-section">
        <SectionHeading label="Skills" title="Skills" />
        {skills.error ? (
          <ErrorState message="Skills could not be loaded." onRetry={skills.retry} />
        ) : skillCategories.length ? (
          <div className="skill-groups">
            {skillCategories.map((category) => (
              <article key={category.slug}>
                <h3>{category.name}</h3>
                <p>{category.skills.map((skill) => skill.name).join(" · ")}</p>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No skills yet" message="Skills have not been added yet." />
        )}
      </section>

      <section className="page-section">
        <SectionHeading label="Timeline" title="Education" />
        {education.error ? (
          <ErrorState message="Education could not be loaded." onRetry={education.retry} />
        ) : educationData.length ? null : (
          <EmptyState title="No education yet" message="Education entries have not been added yet." />
        )}
        {experience.error ? (
          <ErrorState message="Experience could not be loaded." onRetry={experience.retry} />
        ) : experienceData.length ? null : (
          <EmptyState title="No experience yet" message="Experience entries have not been added yet." />
        )}
        {educationData.length || experienceData.length ? (
          <Timeline education={educationData} experience={experienceData} />
        ) : null}
      </section>
    </main>
  );
}
