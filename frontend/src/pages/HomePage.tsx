import { Link, useLocation } from "react-router-dom";

import { EditorialHero } from "../components/EditorialHero";
import { EmptyState } from "../components/EmptyState";
import { ProjectIndex } from "../components/ProjectIndex";
import { SectionHeading } from "../components/SectionHeading";
import { SocialLinks } from "../components/SocialLinks";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function HomePage() {
  const { pathname } = useLocation();
  useSeo({
    title: "Star Hang Limbu | Software Engineer",
    description: "Portfolio of Star Hang Limbu — computer engineering student building web, backend, and AI projects.",
    canonical: pathname,
  });

  const data = portfolio.profile;
  const featured = portfolio.projects.filter((project) => project.is_featured);
  const skillSummary = portfolio.skillCategories.flatMap((category) =>
    category.skills.map((skill) => skill.name),
  );
  const liveCount = portfolio.projects.filter((project) => project.live_url).length;

  if (!data) {
    return (
      <main id="main" tabIndex={-1}>
        <section className="page-section page-title">
          <p className="eyebrow">Portfolio</p>
          <h1 tabIndex={-1}>Star Hang Limbu</h1>
          <EmptyState
            title="Profile not available"
            message="Profile information has not been added yet."
          />
        </section>
      </main>
    );
  }

  return (
    <main id="main" tabIndex={-1}>
      {data.portrait ? (
        <EditorialHero
          roleLabel={data.headline}
          name={data.display_name}
          location={data.location}
          headline={data.headline}
          intro={data.hero_intro}
          ctaText="See selected work"
          ctaTo="/projects"
          portraitSrc={data.portrait}
          portraitAlt={`Portrait of ${data.full_name}`}
          availabilityNote={data.availability.note}
        />
      ) : (
        <section className="page-section page-title">
          <p className="eyebrow">{data.headline}</p>
          <h1 tabIndex={-1}>{data.display_name}</h1>
          <p className="page-intro">{data.hero_intro}</p>
          <div className="home-hero__actions">
            <Link className="primary-link" to="/projects">
              See selected work <ArrowUpRight />
            </Link>
          </div>
        </section>
      )}

      <div className="proof-strip" aria-label="At a glance">
        <div className="proof-strip__item">
          <span className="proof-strip__value">{portfolio.projects.length}</span>
          <span className="proof-strip__label">Projects documented</span>
        </div>
        <div className="proof-strip__item">
          <span className="proof-strip__value">{liveCount}</span>
          <span className="proof-strip__label">Live deployments</span>
        </div>
        <div className="proof-strip__item">
          <span className="proof-strip__value">{portfolio.certifications.length}</span>
          <span className="proof-strip__label">Certifications</span>
        </div>
        <div className="proof-strip__item">
          <span className="proof-strip__value">{data.location}</span>
          <span className="proof-strip__label">Based in</span>
        </div>
      </div>

      <section className="page-section" id="selected-work">
        <SectionHeading
          action={<Link to="/projects">View all work</Link>}
          label="Selected work"
          title="Projects built with care"
        />
        <ProjectIndex projects={featured.length ? featured : portfolio.projects.slice(0, 4)} />
      </section>

      <section className="page-section">
        <SectionHeading label="About" title="A practical builder" action={<Link to="/about">More about me</Link>} />
        <div className="about-teaser">
          {data.about ? <p className="page-intro about-teaser__intro">{data.about}</p> : (
            <EmptyState title="About not available" message="A profile biography has not been added yet." />
          )}
          {skillSummary.length ? (
            <p className="skill-summary">{skillSummary.join(" · ")}</p>
          ) : (
            <EmptyState title="No skills yet" message="Skills have not been added yet." />
          )}
          <div style={{ marginTop: "1.5rem" }}>
            <SocialLinks links={portfolio.socialLinks} />
          </div>
        </div>
      </section>
    </main>
  );
}
