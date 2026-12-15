import { Link, useLocation } from "react-router-dom";

import { EditorialHero } from "../components/EditorialHero";
import { EmptyState } from "../components/EmptyState";
import { ProjectIndex } from "../components/ProjectIndex";
import { SectionHeading } from "../components/SectionHeading";
import { SocialLinks } from "../components/SocialLinks";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

const coreSkills = [
  "Python",
  "Django / DRF",
  "FastAPI",
  "React",
  "PostgreSQL",
  "Redis",
  "Docker",
  "RAG / LLM APIs",
];

export function HomePage() {
  const { pathname } = useLocation();
  useSeo({
    title: "Star Hang Limbu | Software Engineer",
    description:
      "Software engineer in Nepal focused on backend engineering, full-stack development, and applied AI integration.",
    canonical: pathname,
  });

  const data = portfolio.profile;
  const featured = portfolio.projects.filter((project) => project.is_featured);
  const liveCount = portfolio.projects.filter((project) => project.live_url).length;
  const uniqueTechCount = new Set(portfolio.projects.flatMap((project) => project.tech_stack)).size;
  const focusAreas = Array.from(new Set(portfolio.projects.map((project) => project.category.name)));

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
          intro={data.hero_intro}
          ctaText="View projects"
          ctaTo="/projects"
          portraitSrc={data.portrait}
          portraitAlt={`Portrait of ${data.full_name}`}
          availabilityNote={data.availability.note}
          focusAreas={data.specializations}
        />
      ) : (
        <section className="page-section page-title">
          <p className="eyebrow">{data.headline}</p>
          <h1 tabIndex={-1}>{data.display_name}</h1>
          <p className="page-intro">{data.hero_intro}</p>
          <div className="home-hero__actions">
            <Link className="primary-link" to="/projects">
              View projects <ArrowUpRight />
            </Link>
          </div>
        </section>
      )}

      <section className="proof-strip" aria-label="At a glance">
        <div className="proof-strip__item">
          <p className="proof-strip__label">Specializations</p>
          <p className="proof-strip__value">{data.specializations.join(" / ")}</p>
          <p className="proof-strip__detail">Software engineering work across APIs, web applications, and applied AI features.</p>
        </div>
        <div className="proof-strip__item">
          <p className="proof-strip__label">Selected projects</p>
          <p className="proof-strip__value">{portfolio.projects.length} documented</p>
          <p className="proof-strip__detail">Project pages include the problem, my role, architecture, and technical notes.</p>
        </div>
        <div className="proof-strip__item">
          <p className="proof-strip__label">Live applications</p>
          <p className="proof-strip__value">{liveCount} deployed</p>
          <p className="proof-strip__detail">Public demos are linked when available; other projects include source code.</p>
        </div>
        <div className="proof-strip__item">
          <p className="proof-strip__label">Technologies used</p>
          <p className="proof-strip__value">{uniqueTechCount} across projects</p>
          <p className="proof-strip__detail">From API/data layers to frontend interfaces and AI tooling ({focusAreas.join(", ")}).</p>
        </div>
      </section>

      <section className="page-section" id="selected-work">
        <SectionHeading
          action={<Link to="/projects">View all work</Link>}
          label="Selected work"
          title="Projects"
        />
        <ProjectIndex projects={featured.length ? featured : portfolio.projects.slice(0, 4)} />
      </section>

      <section className="page-section">
        <SectionHeading label="About" title="Background" action={<Link to="/about">More about me</Link>} />
        <div className="about-teaser">
          {data.about ? (
            <p className="page-intro about-teaser__intro">
              {data.about.split("\n\n").slice(0, 2).join(" ")}
            </p>
          ) : (
            <EmptyState title="About not available" message="A profile biography has not been added yet." />
          )}
          <p className="skill-summary" aria-label="Core technologies">
            {coreSkills.join(" · ")}
          </p>
          <div style={{ marginTop: "1.5rem" }}>
            <SocialLinks links={portfolio.socialLinks} />
          </div>
        </div>
      </section>
    </main>
  );
}
