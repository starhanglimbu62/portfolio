import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";

import type { Profile } from "../types/content";
import { MobileMenu } from "./MobileMenu";
import { MenuIcon } from "./icons/MenuIcon";

const links = [
  { label: "Work", to: "/projects" },
  { label: "About", to: "/about" },
  { label: "Certifications", to: "/certifications" },
  { label: "CV", to: "/cv", cv: true },
  { label: "Contact", to: "/contact" },
];

export function Header({
  profile,
}: {
  profile: Pick<Profile, "display_name" | "availability"> | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 8);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className={`site-header${scrolled ? " site-header--scrolled" : ""}`}>
        <div className="site-header__inner">
          <Link aria-label="Home" className="site-wordmark" to="/">
            {profile?.display_name || "Star Hang Limbu"}
          </Link>
          <nav aria-label="Primary" className="desktop-nav">
            {links.map(({ label, to, cv }) => (
              <NavLink
                className={({ isActive }) =>
                  `${cv ? "desktop-nav__cv" : "desktop-nav__link"}${isActive ? " is-active" : ""}`
                }
                key={to}
                to={to}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="icon-button mobile-menu-trigger"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            ref={triggerRef}
            type="button"
          >
            <MenuIcon />
          </button>
        </div>
      </header>
      <MobileMenu
        onClose={() => setMenuOpen(false)}
        open={menuOpen}
        triggerRef={triggerRef}
      />
    </>
  );
}
