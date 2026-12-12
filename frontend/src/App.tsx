import { Route, Routes, useLocation } from "react-router-dom";

import { useSeo, type SeoMetadata } from "./hooks/useSeo";

const routeMetadata = {
  home: {
    title: "Home | Star Hang Limbu",
    description: "Backend and full-stack engineering portfolio.",
  },
  work: {
    title: "Work | Star Hang Limbu",
    description: "Selected project work by Star Hang Limbu.",
  },
  project: {
    title: "Project | Star Hang Limbu",
    description: "Project details from Star Hang Limbu's portfolio.",
  },
  about: {
    title: "About | Star Hang Limbu",
    description: "About Star Hang Limbu and his engineering focus.",
  },
  certifications: {
    title: "Certifications | Star Hang Limbu",
    description: "Certifications held by Star Hang Limbu.",
  },
  cv: {
    title: "CV | Star Hang Limbu",
    description: "Curriculum vitae documents for Star Hang Limbu.",
  },
  contact: {
    title: "Contact | Star Hang Limbu",
    description: "Contact Star Hang Limbu.",
  },
  notFound: {
    title: "Page not found | Star Hang Limbu",
    description: "The requested page could not be found.",
  },
} satisfies Record<string, SeoMetadata>;

function RouteShell({ metadata }: { metadata: SeoMetadata }) {
  const { pathname } = useLocation();
  useSeo({ ...metadata, canonical: metadata.canonical ?? pathname });

  return (
    <main id="main">
      <h1 tabIndex={-1}>{metadata.title.split(" | ")[0]}</h1>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<RouteShell metadata={routeMetadata.home} />} path="/" />
      <Route element={<RouteShell metadata={routeMetadata.work} />} path="/projects" />
      <Route element={<RouteShell metadata={routeMetadata.project} />} path="/projects/:slug" />
      <Route element={<RouteShell metadata={routeMetadata.about} />} path="/about" />
      <Route
        element={<RouteShell metadata={routeMetadata.certifications} />}
        path="/certifications"
      />
      <Route element={<RouteShell metadata={routeMetadata.cv} />} path="/cv" />
      <Route element={<RouteShell metadata={routeMetadata.contact} />} path="/contact" />
      <Route element={<RouteShell metadata={routeMetadata.notFound} />} path="*" />
    </Routes>
  );
}
