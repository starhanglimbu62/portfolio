import type { Profile, SocialLink } from "../types/content";
import { SocialLinks } from "./SocialLinks";
import { ArrowUpRight } from "./icons/ArrowUpRight";

export function Footer({
  profile,
  socialLinks,
}: {
  profile: Profile | null;
  socialLinks: SocialLink[];
}) {
  const email = profile?.email.trim();

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="eyebrow">Contact</p>
        <h2>
          {profile?.availability.note ||
            "Open to internships and junior software engineering roles."}
        </h2>
        {email ? (
          <a className="footer-email" href={`mailto:${email}`}>
            {email}
            <ArrowUpRight />
          </a>
        ) : null}
        <SocialLinks links={socialLinks} />
        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} {profile?.display_name || "Star Hang Limbu"}</span>
          <a href="#main">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
