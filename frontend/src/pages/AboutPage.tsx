import { useLocation } from "react-router-dom";

import { EmptyState } from "../components/EmptyState";
import { SectionHeading } from "../components/SectionHeading";
import { Timeline } from "../components/Timeline";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function AboutPage() {
  const { pathname } = useLocation();
  useSeo({
    title: "About | Star Hang Limbu",
    description: "About Star Hang Limbu and his engineering focus.",
    canonical: pathname,
  });

  const { profile, skillCategories, education, experience } = portfolio;

  return (
    <main id="main" tabIndex={-1}>
      <section className="page-title page-section">
        <p className="eyebrow">About</p>
        <h1 tabIndex={-1}>About</h1>
      </section>

      <section className="page-section about-content">
        {profile ? (
          <>
            {profile.about ? <p className="prose prose--lead">{profile.about}</p> : (
              <EmptyState
                title="Biography not available"
                message="A profile biography has not been added yet."
              />
            )}
            <div className="about-grid">
              {profile.philosophy ? (
                <article>
                  <p className="eyebrow">Philosophy</p>
                  <p>{profile.philosophy}</p>
                </article>
              ) : null}
              {profile.current_focus ? (
                <article>
                  <p className="eyebrow">Current focus</p>
                  <p>{profile.current_focus}</p>
                </article>
              ) : null}
              {profile.career_interests ? (
                <article>
                  <p className="eyebrow">Career interests</p>
                  <p>{profile.career_interests}</p>
                </article>
              ) : null}
            </div>
          </>
        ) : (
          <EmptyState
            title="Profile not available"
            message="Profile information has not been added yet."
          />
        )}
      </section>

      <section className="page-section">
        <SectionHeading label="Skills" title="Skills" />
        {skillCategories.length ? (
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
        {!education.length ? (
          <EmptyState
            title="No education yet"
            message="Education entries have not been added yet."
          />
        ) : null}
        {!experience.length ? (
          <EmptyState
            title="No experience yet"
            message="Experience entries have not been added yet."
          />
        ) : null}
        {education.length || experience.length ? (
          <Timeline education={education} experience={experience} />
        ) : null}
      </section>
    </main>
  );
}
