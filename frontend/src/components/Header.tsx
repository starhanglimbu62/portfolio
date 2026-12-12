import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";

import type { Profile } from "../types/content";
import { useTheme } from "../hooks/useTheme";
import { MobileMenu } from "./MobileMenu";
import { MenuIcon } from "./icons/MenuIcon";

const links = [
  { label: "Work", to: "/projects" },
  { label: "About", to: "/about" },
  { label: "Certifications", to: "/certifications" },
  { label: "CV", to: "/cv", cv: true },
  { label: "Contact", to: "/contact" },
];

function ThemeIcon({ theme }: { theme: "light" | "dark" }) {
  return theme === "dark" ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" width="18" height="18">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.64 5.64 4.22 4.22M19.78 19.78l-1.42-1.42M18.36 5.64l1.42-1.42M4.22 19.78l1.42-1.42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" width="18" height="18">
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Header({
  profile,
}: {
  profile: Pick<Profile, "display_name" | "availability"> | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { theme, toggleTheme } = useTheme();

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
          <div className="site-header__actions">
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
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              type="button"
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              <ThemeIcon theme={theme} />
            </button>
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
