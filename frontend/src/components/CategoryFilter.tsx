import { Link } from "react-router-dom";

import type { ProjectCategory } from "../types/content";

export function CategoryFilter({
  categories,
  activeCategory,
}: {
  categories: ProjectCategory[];
  activeCategory: string | null;
}) {
  function filterUrl(slug: string | null) {
    const params = new URLSearchParams();
    if (slug) {
      params.set("category", slug);
    }
    params.set("page", "1");
    return `/projects?${params.toString()}`;
  }

  return (
    <nav aria-label="Filter projects by category" className="category-filter">
      <Link
        aria-current={activeCategory === null ? "page" : undefined}
        className="category-filter__link"
        to={filterUrl(null)}
      >
        All projects
      </Link>
      {categories.map((category) => (
        <Link
          aria-current={activeCategory === category.slug ? "page" : undefined}
          className="category-filter__link"
          key={category.slug}
          to={filterUrl(category.slug)}
        >
          {category.name}
        </Link>
      ))}
    </nav>
  );
}
