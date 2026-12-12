export interface Profile {
  full_name: string;
  display_name: string;
  headline: string;
  hero_intro: string;
  about: string;
  philosophy: string;
  current_focus: string;
  career_interests: string;
  location: string;
  email: string;
  availability: {
    status: string;
    note: string;
  };
  portrait: string | null;
  updated_at: string;
}

export interface SocialLink {
  platform: string;
  label: string;
  url: string;
  icon_key: string;
}

export interface Skill {
  name: string;
}

export interface SkillCategory {
  name: string;
  slug: string;
  skills: Skill[];
}

export interface ProjectCategory {
  name: string;
  slug: string;
}

export interface ProjectSummary {
  slug: string;
  title: string;
  tagline: string;
  category: ProjectCategory;
  tech_stack: string[];
  year: number;
  cover_image: string | null;
  is_featured: boolean;
}

export interface ProjectImage {
  image: string;
  alt_text: string;
  caption: string;
}

export interface ProjectDetail extends ProjectSummary {
  summary: string;
  problem: string;
  contribution: string;
  features: string[];
  architecture: string;
  repo_url: string | null;
  live_url: string | null;
  images: ProjectImage[];
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Certification {
  title: string;
  issuer: string;
  issue_date: string;
  expiry_date: string | null;
  credential_url: string | null;
  file: string | null;
  file_type: "image" | "pdf" | null;
  is_featured: boolean;
}

export interface CVDocument {
  slug: string;
  title: string;
  description: string;
  target_role: string;
  file: string | null;
  download_url: string;
  version: string;
  updated_at: string;
}

export interface Education {
  institution: string;
  degree: string;
  field_of_study: string;
  location: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string;
}

export interface Experience {
  kind: "work" | "internship" | "training" | "activity";
  role: string;
  organization: string;
  location: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string;
  highlights: string[];
}

export interface ContactSubmission {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}
