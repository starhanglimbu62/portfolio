import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { useApi } from "./hooks/useApi";
import type { Profile, SocialLink } from "./types/api";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { CertificationsPage } from "./pages/CertificationsPage";
import { CvPage } from "./pages/CvPage";
import { ContactPage } from "./pages/ContactPage";

function RouteFocusManager() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    let focusedHeading: HTMLElement | null = null;
    const focusHeading = () => {
      const heading = document.querySelector<HTMLElement>("#main h1");
      if (heading && heading !== focusedHeading) {
        focusedHeading = heading;
        heading.focus();
      }
    };

    focusHeading();
    const observer = new MutationObserver(focusHeading);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [pathname, search]);

  return null;
}

export default function App() {
  const profile = useApi<Profile>("/api/profile/");
  const socialLinks = useApi<SocialLink[]>("/api/social-links/");
  const profileData = profile.error ? null : profile.data;

  return (
    <>
      <Header profile={profileData} />
      <RouteFocusManager />
      <Routes>
        <Route element={<HomePage />} path="/" />
        <Route element={<ProjectsPage />} path="/projects" />
        <Route element={<ProjectDetailPage />} path="/projects/:slug" />
        <Route element={<AboutPage />} path="/about" />
        <Route element={<CertificationsPage />} path="/certifications" />
        <Route element={<CvPage />} path="/cv" />
        <Route element={<ContactPage />} path="/contact" />
        <Route element={<NotFoundPage />} path="*" />
      </Routes>
      <Footer profile={profileData} socialLinks={socialLinks.data ?? []} />
    </>
  );
}
