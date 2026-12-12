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
    title: "Home | Star Hang Limbu",
    description: "Backend and full-stack engineering portfolio.",
    canonical: pathname,
  });

  const data = portfolio.profile;
  const skillSummary = portfolio.skillCategories.flatMap((category) =>
    category.skills.map((skill) => skill.name),
  );

  if (!data) {
    return (
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <div className="hero__identity">
            <h1 tabIndex={-1}>Home</h1>
            <EmptyState
              title="Profile not available"
              message="Profile information has not been added yet."
            />
            <div className="hero__actions">
              <Link className="primary-link" to="/projects">
                View work
                <ArrowUpRight />
              </Link>
              <Link className="text-link" to="/contact">Contact</Link>
            </div>
          </div>
        </section>
        <section className="page-section">
          <SectionHeading action={<Link to="/projects">View all work</Link>} label="Selected work" title="Selected work" />
          <ProjectIndex projects={portfolio.projects.filter((project) => project.is_featured)} />
        </section>
        <section className="page-section about-teaser">
          <SectionHeading label="About" title="About" />
          <EmptyState title="About not available" message="A profile biography has not been added yet." />
          <EmptyState title="No skills yet" message="Skills have not been added yet." />
        </section>
      </main>
    );
  }

  if (data.portrait) {
    return (
      <main id="main" tabIndex={-1}>
        <EditorialHero
          bigWord="PORTFOLIO"
          roleLabel={data.headline}
          name={data.display_name}
          location={data.location}
          websiteUrl="https://starhanglimbu.com.np"
          headline={data.display_name}
          intro={data.hero_intro}
          availabilityNote={data.availability.note}
          ctaText="View work"
          ctaTo="/projects"
          portraitSrc={data.portrait}
          portraitAlt={`Portrait of ${data.full_name}`}
          socialLinks={portfolio.socialLinks}
        />

        <section className="page-section">
          <SectionHeading
            action={<Link to="/projects">View all work</Link>}
            label="Selected work"
            title="Selected work"
          />
          <ProjectIndex
            projects={portfolio.projects.filter((project) => project.is_featured)}
          />
        </section>

        <section className="page-section about-teaser">
          <SectionHeading label="About" title="About" />
          {data.about ? <p className="prose">{data.about}</p> : (
            <EmptyState title="About not available" message="A profile biography has not been added yet." />
          )}
          {skillSummary.length ? (
            <p className="skill-summary">{skillSummary.join(" · ")}</p>
          ) : (
            <EmptyState title="No skills yet" message="Skills have not been added yet." />
          )}
        </section>
      </main>
    );
  }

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
          <SocialLinks links={portfolio.socialLinks} />
        </div>
      </section>

      <section className="page-section">
        <SectionHeading
          action={<Link to="/projects">View all work</Link>}
          label="Selected work"
          title="Selected work"
        />
        <ProjectIndex
          projects={portfolio.projects.filter((project) => project.is_featured)}
        />
      </section>

      <section className="page-section about-teaser">
        <SectionHeading label="About" title="About" />
        {data.about ? <p className="prose">{data.about}</p> : (
          <EmptyState title="About not available" message="A profile biography has not been added yet." />
        )}
        {skillSummary.length ? (
          <p className="skill-summary">{skillSummary.join(" · ")}</p>
        ) : (
          <EmptyState title="No skills yet" message="Skills have not been added yet." />
        )}
      </section>
    </main>
  );
}
