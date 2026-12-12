import { Link } from "react-router-dom";

import type { SocialLink } from "../types/content";
import { SocialLinks } from "./SocialLinks";
import "../styles/editorial-hero.css";

type EditorialHeroProps = {
  roleLabel: string;
  name: string;
  headline: string;
  intro?: string;
  ctaText: string;
  ctaTo: string;
  portraitSrc: string;
  portraitAlt: string;
  socialLinks?: SocialLink[];
  location?: string;
  availabilityNote?: string;
};

export function EditorialHero({
  roleLabel,
  name,
  headline,
  intro,
  ctaText,
  ctaTo,
  portraitSrc,
  portraitAlt,
  socialLinks = [],
  location,
  availabilityNote,
}: EditorialHeroProps) {
  return (
    <section className="editorial-hero" aria-label="Introduction">
      <div className="editorial-hero__inner">
        <header className="editorial-hero__topbar">
          <p className="editorial-hero__brand">
            {name}
            <span className="editorial-hero__brand-dot" aria-hidden="true" />
          </p>
          <nav className="editorial-hero__topnav" aria-label="Hero links">
            <Link to="/about">About</Link>
            <Link to="/projects">Work</Link>
            <Link to="/contact">Contact</Link>
          </nav>
        </header>

        <div className="editorial-hero__main">
          <div className="editorial-hero__copy">
            <p className="editorial-hero__eyebrow">{roleLabel}</p>
            <h1 className="editorial-hero__headline" tabIndex={-1}>
              <span className="editorial-hero__line">Building</span>
              <span className="editorial-hero__line">Software</span>
              <span className="editorial-hero__line">
                That <span className="editorial-hero__line--serif">Works.</span>
              </span>
            </h1>

            <div className="editorial-hero__lower">
              <p className="editorial-hero__intro">{intro || headline}</p>

              <div className="editorial-hero__meta">
                <div className="editorial-hero__meta-item">
                  <p className="editorial-hero__meta-value">{location || "Nepal"}</p>
                  <p className="editorial-hero__meta-label">Based in</p>
                </div>
                <div className="editorial-hero__meta-item">
                  <p className="editorial-hero__meta-value">Open</p>
                  <p className="editorial-hero__meta-label">For opportunities</p>
                </div>
              </div>

              <div className="editorial-hero__actions">
                <Link className="editorial-hero__cta" to={ctaTo}>
                  <span>{ctaText}</span>
                  <span className="editorial-hero__cta-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M7 17 17 7M8 7h8v8" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                </Link>
                <p className="editorial-hero__availability">
                  <span className="editorial-hero__availability-dot" aria-hidden="true" />
                  {availabilityNote || "Available for new projects"}
                </p>
              </div>
            </div>
          </div>

          <div className="editorial-hero__visual">
            <div className="editorial-hero__portrait-wrap">
              <div className="editorial-hero__portrait-bg" aria-hidden="true">
                <span className="editorial-hero__circle editorial-hero__circle--lg" />
                <span className="editorial-hero__circle editorial-hero__circle--sm" />
              </div>
              <figure className="editorial-hero__portrait">
                <img
                  src={portraitSrc}
                  alt={portraitAlt}
                  className="editorial-hero__portrait-image"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </figure>
              <div className="editorial-hero__name-tag">
                <span className="editorial-hero__name-tag-label">Portfolio</span>
                <span className="editorial-hero__name-tag-value">{name}</span>
              </div>
            </div>
          </div>
        </div>

        <footer className="editorial-hero__footer">
          <div className="editorial-hero__footer-left">
            <p className="editorial-hero__footer-label">Find me on</p>
            <SocialLinks links={socialLinks} />
          </div>
          <a className="editorial-hero__scroll" href="#selected-work">
            <span>Scroll down</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14m0 0 5-5m-5 5-5-5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </a>
        </footer>
      </div>
    </section>
  );
}
