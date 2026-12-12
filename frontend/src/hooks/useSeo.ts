import { useEffect } from "react";

export interface SeoMetadata {
  title: string;
  description: string;
  canonical?: string;
  image?: string;
}

const canonicalOrigin = "https://starhanglimbu.com.np";

function setMeta(attribute: "name" | "property", key: string, content: string | undefined) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);

  if (content === undefined) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }

  element.content = content;
}

export function useSeo(metadata: SeoMetadata): void {
  useEffect(() => {
    const image = metadata.image?.trim();

    document.title = metadata.title;
    setMeta("name", "description", metadata.description);
    setMeta("property", "og:title", metadata.title);
    setMeta("property", "og:description", metadata.description);
    setMeta("property", "og:url", new URL(metadata.canonical ?? window.location.pathname, canonicalOrigin).href);
    setMeta(
      "property",
      "og:image",
      image ? new URL(image, canonicalOrigin).href : undefined,
    );

    const canonicalUrl = new URL(metadata.canonical ?? window.location.pathname, canonicalOrigin);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }

    canonical.href = canonicalUrl.href;
  }, [metadata.canonical, metadata.description, metadata.image, metadata.title]);
}
