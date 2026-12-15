import { Link } from "react-router-dom";

type EditorialHeroProps = {
  roleLabel: string;
  name: string;
  intro?: string;
  ctaText: string;
  ctaTo: string;
  portraitSrc: string;
  portraitAlt: string;
  location?: string;
  availabilityNote?: string;
  focusAreas?: string[];
};

export function EditorialHero({
  roleLabel,
  name,
  intro,
  ctaText,
  ctaTo,
  portraitSrc,
  portraitAlt,
  location,
  availabilityNote,
  focusAreas,
}: EditorialHeroProps) {
  return (
    <section className="home-hero" aria-label="Introduction">
      <div className="home-hero__grid">
        <div className="home-hero__copy">
          <p className="eyebrow home-hero__eyebrow">{roleLabel}</p>
          <h1 tabIndex={-1}>{name}</h1>
          {intro ? <p className="home-hero__intro">{intro}</p> : null}

          <div className="home-hero__actions">
            <Link className="primary-link" to={ctaTo}>
              <span>{ctaText}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="M7 17 17 7M8 7h8v8" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Link>
            <Link className="text-link" to="/contact">
              Contact
            </Link>
          </div>

          <dl className="home-hero__meta">
            <div>
              <dt className="home-hero__meta-label">Based in</dt>
              <dd className="home-hero__meta-value">{location || "Kathmandu, Nepal"}</dd>
            </div>
            <div>
              <dt className="home-hero__meta-label">Focus</dt>
              <dd className="home-hero__meta-value">
                {focusAreas?.length ? focusAreas.join(" · ") : "Backend · Full-stack · Applied AI"}
              </dd>
            </div>
            <div>
              <dt className="home-hero__meta-label">Availability</dt>
              <dd className="home-hero__meta-value home-hero__availability">
                <span className="home-hero__dot" aria-hidden="true" />
                <span>{availabilityNote || "Open to opportunities"}</span>
              </dd>
            </div>
          </dl>
        </div>

        <figure className="home-hero__portrait">
          <img
            src={portraitSrc}
            alt={portraitAlt}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            width="1024"
            height="1024"
          />
        </figure>
      </div>
    </section>
  );
}
