import { Link } from "react-router-dom";

import type { SocialLink } from "../types/content";
import { SocialLinks } from "./SocialLinks";
import "../styles/editorial-hero.css";

type EditorialHeroProps = {
  bigWord?: string;
  roleLabel: string;
  name: string;
  location?: string;
  websiteUrl: string;
  headline: string;
  intro?: string;
  availabilityNote?: string;
  ctaText: string;
  ctaTo: string;
  portraitSrc: string;
  portraitAlt: string;
  socialLinks?: SocialLink[];
};

function splitWord(word: string) {
  const chars = Array.from(word.toUpperCase());
  const middleStart = Math.floor(chars.length / 2) - 1;
  const outlineIndex = new Set(
    [middleStart, middleStart + 1].filter((i) => i >= 0 && i < chars.length),
  );

  return { chars, outlineIndex };
}

export function EditorialHero({
  bigWord = "PORTFOLIO",
  roleLabel,
  name,
  location,
  websiteUrl,
  headline,
  intro,
  availabilityNote,
  ctaText,
  ctaTo,
  portraitSrc,
  portraitAlt,
  socialLinks = [],
}: EditorialHeroProps) {
  const { chars, outlineIndex } = splitWord(bigWord);

  return (
    <section className="editorial-hero" aria-label="Introduction">
      <div className="editorial-hero__inner">
        <p className="editorial-hero__corner editorial-hero__corner--role">{roleLabel}</p>
        <p className="editorial-hero__corner editorial-hero__corner--arrow" aria-hidden="true">
          <span className="editorial-hero__arrow-line" />
          <span className="editorial-hero__arrow-head" />
        </p>

        <div className="editorial-hero__word editorial-hero__word--filled" aria-hidden="true">
          {chars.map((char, index) => (
            <span
              key={`fill-${index}-${char}`}
              className={
                outlineIndex.has(index)
                  ? "editorial-hero__letter is-outline-slot"
                  : "editorial-hero__letter"
              }
            >
              {char}
            </span>
          ))}
        </div>

        <div className="editorial-hero__copy">
          {location ? <p className="editorial-hero__eyebrow">Based in {location}</p> : null}
          <h1 className="editorial-hero__headline" tabIndex={-1}>
            {headline}
          </h1>
          {intro ? <p className="editorial-hero__intro">{intro}</p> : null}
          {availabilityNote ? (
            <p className="editorial-hero__availability">
              <span aria-hidden="true" className="editorial-hero__availability-dot" />
              {availabilityNote}
            </p>
          ) : null}
          <div className="editorial-hero__actions">
            <Link className="editorial-hero__cta" to={ctaTo}>
              <span>{ctaText}</span>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h9M8.5 4 12.5 8l-4 4" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </Link>
            <Link className="editorial-hero__secondary" to="/contact">
              Contact
            </Link>
          </div>
          <SocialLinks links={socialLinks} />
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

        <div className="editorial-hero__word editorial-hero__word--outline" aria-hidden="true">
          {chars.map((char, index) => (
            <span
              key={`outline-${index}-${char}`}
              className={
                outlineIndex.has(index)
                  ? "editorial-hero__letter is-outline"
                  : "editorial-hero__letter is-ghost"
              }
            >
              {char}
            </span>
          ))}
        </div>

        <p className="editorial-hero__corner editorial-hero__corner--name">{name}</p>
        <p className="editorial-hero__corner editorial-hero__corner--url">
          <a href={websiteUrl} target="_blank" rel="noreferrer">
            {websiteUrl.replace(/^https?:\/\//, "")}
          </a>
        </p>
      </div>
    </section>
  );
}
