import type { SocialLink } from "../types/content";
import { SocialIcon } from "./icons/SocialIcon";

export function SocialLinks({ links }: { links: SocialLink[] }) {
  if (!links.length) return null;

  return (
    <ul aria-label="Social links" className="social-links">
      {links.map((link) => (
        <li key={`${link.platform}-${link.url}`}>
          <a href={link.url} rel="noreferrer" target="_blank">
            <SocialIcon platform={link.icon_key || link.platform} />
            <span>{link.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
