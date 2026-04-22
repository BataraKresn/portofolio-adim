export type SkillCategory =
  | "Infrastructure"
  | "Cloud"
  | "Virtualization"
  | "Containers"
  | "Monitoring"
  | "Networking"
  | "DB"
  | "Other";

export interface Profile {
  id: number;
  fullName: string;
  headline: string;
  summary: string;
  location: string;
  email: string;
  phone?: string;
  github?: string;
  linkedin?: string;
  photo?: MediaFile;
  cvFile?: MediaFile;
}

export interface MediaFile {
  url: string;
  alternativeText?: string;
  name?: string;
}

export interface Skill {
  id: number;
  name: string;
  category: SkillCategory;
  level?: string;
  icon?: string;
}

export interface Experience {
  id: number;
  company: string;
  role: string;
  startDate: string;
  endDate?: string | null;
  location?: string;
  description?: unknown;
  responsibilities?: string[];
  techStack?: string[];
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  shortDesc: string;
  longDesc?: unknown;
  role?: string;
  startDate?: string;
  endDate?: string;
  techStack?: string[];
  github?: string;
  demo?: string;
  gallery?: MediaFile[];
  featured?: boolean;
}

export interface Certification {
  id: number;
  title: string;
  issuer: string;
  date: string;
  imageUrl?: string;
  credentialUrl?: string;
  type: "cert" | "training";
}

export interface Testimonial {
  id: number;
  name: string;
  role?: string;
  company?: string;
  quote: string;
}
