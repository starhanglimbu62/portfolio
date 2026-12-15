import { Link, useLocation } from "react-router-dom";

import { EmptyState } from "../components/EmptyState";
import { SectionHeading } from "../components/SectionHeading";
import { Timeline } from "../components/Timeline";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

function renderParagraphs(text: string) {
  return text.split("\n\n").map((paragraph) => (
    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
  ));
}

export function AboutPage() {
  const { pathname } = useLocation();
  useSeo({
    title: "About | Star Hang Limbu",
    description:
      "Computer engineering student in Nepal focused on backend, full-stack, and applied AI software engineering.",
    canonical: pathname,
  });

  const { profile, skillCategories, education, experience } = portfolio;

  return (
    <main id="main" tabIndex={-1}>
      <section className="page-title page-section">
        <p className="eyebrow">About</p>
        <h1 tabIndex={-1}>Background and approach</h1>
        <p className="page-intro">
          A short look at what I study, what I build, and how I approach software engineering.
        </p>
      </section>

      <section className="page-section about-content">
        {profile ? (
          <>
            {profile.about ? (
              <div className="prose prose--lead">{renderParagraphs(profile.about)}</div>
            ) : (
              <EmptyState
                title="Biography not available"
                message="A profile biography has not been added yet."
              />
            )}
            <div className="about-grid">
              {profile.philosophy ? (
                <article>
                  <p className="eyebrow">How I work</p>
                  {renderParagraphs(profile.philosophy)}
                </article>
              ) : null}
              {profile.current_focus ? (
                <article>
                  <p className="eyebrow">Current focus</p>
                  {renderParagraphs(profile.current_focus)}
                </article>
              ) : null}
              {profile.career_interests ? (
                <article>
                  <p className="eyebrow">Looking for</p>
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
        <SectionHeading label="Skills" title="Technical skills" />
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
        <SectionHeading label="Timeline" title="Education and experience" />
        <p className="page-intro about-timeline-intro">
          Employment and education are listed here. Academic and personal software projects are documented on the{" "}
          <Link to="/projects">Projects</Link> page.
        </p>
        {!education.length && !experience.length ? (
          <EmptyState
            title="No timeline entries yet"
            message="Education and experience entries have not been added yet."
          />
        ) : null}
        {education.length || experience.length ? (
          <Timeline education={education} experience={experience} />
        ) : null}
      </section>
    </main>
  );
}
