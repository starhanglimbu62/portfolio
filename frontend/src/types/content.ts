export type PublicAssetPath = `/${string}`;

export function isPublicAssetPath(value: string): value is PublicAssetPath {
  return value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
}

export interface Profile {
  full_name: string;
  display_name: string;
  headline: string;
  specializations: string[];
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
  portrait: PublicAssetPath | null;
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
  summary: string;
  category: ProjectCategory;
  tech_stack: string[];
  year: number;
  cover_image: PublicAssetPath | null;
  is_featured: boolean;
  live_url: string | null;
}

export interface ProjectImage {
  image: PublicAssetPath;
  alt_text: string;
  caption: string;
}

export interface ProjectDetail extends ProjectSummary {
  summary: string;
  problem: string;
  objective: string;
  contribution: string;
  features: string[];
  architecture: string;
  challenges: string[];
  decisions: string[];
  status: string;
  repo_url: string | null;
  images: ProjectImage[];
  updated_at: string;
}

export interface Certification {
  title: string;
  issuer: string;
  issue_date: string;
  expiry_date: string | null;
  credential_url: string | null;
  file: PublicAssetPath | null;
  file_type: "image" | "pdf" | null;
  image: PublicAssetPath | null;
  is_featured: boolean;
}

export interface CVDocument {
  slug: string;
  title: string;
  description: string;
  target_role: string;
  file: PublicAssetPath | null;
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

export interface PortfolioContent {
  profile: Profile | null;
  socialLinks: SocialLink[];
  skillCategories: SkillCategory[];
  projectCategories: ProjectCategory[];
  projects: ProjectDetail[];
  certifications: Certification[];
  cvs: CVDocument[];
  education: Education[];
  experience: Experience[];
}
