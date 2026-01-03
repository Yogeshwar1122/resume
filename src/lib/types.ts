
import { z } from 'zod';
import { Timestamp } from 'firebase/firestore';

/* ---------------- PERSONAL INFO ---------------- */

export const personalInfoSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string(),
  address: z.string(),
  summary: z.string(),
  avatarUrl: z.string().optional(),
  jobTitle: z.string().optional(),
});

/* ---------------- EXPERIENCE ---------------- */

export const experienceSchema = z.object({
  id: z.string(),
  jobTitle: z.string().min(1, 'Job title is required'),
  company: z.string().min(1, 'Company is required'),
  startDate: z.string(),
  endDate: z.string(),
  description: z.string(),
});

/* ---------------- EDUCATION ---------------- */

export const educationSchema = z.object({
  id: z.string(),
  institution: z.string().min(1, 'Institution is required'),
  degree: z.string().min(1, 'Degree is required'),
  graduationDate: z.string(),
});

/* ---------------- PROJECTS ---------------- */

export const projectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Project name is required'),
  description: z.string(),
});

/* ---------------- SKILLS (FIXED DATA MODEL) ---------------- */

export const skillsSchema = z
  .object({
    content: z.string().optional(),
  })
  .transform((data) => ({
    items: data.content
        ?.split(/,|\n/)
        .map(s => s.trim())
        .filter(Boolean) ?? [],
    content: data.content ?? '',
  }));


/* ---------------- RESUME ---------------- */

export const resumeSchema = z.object({
  personalInfo: personalInfoSchema,
  experience: z.array(experienceSchema),
  education: z.array(educationSchema),
  projects: z.array(projectSchema),
  skills: skillsSchema,
});

/* ---------------- TYPES ---------------- */

export type ResumeData = z.infer<typeof resumeSchema>;
export type PersonalInfo = z.infer<typeof personalInfoSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Skills = z.infer<typeof skillsSchema>;

export type Template =
  | 'classic'
  | 'modern'
  | 'minimalist'
  | 'bold'
  | 'elegant'
  | 'corporate-blue'
  | 'deep-purple'
  | 'forest-green'
  | string;

/* ---------------- TEMPLATE / PAGE STRUCTURE (UNCHANGED) ---------------- */

export type SectionStyle = {
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
};

export type Section = {
  sectionId: string;
  pageId: string;
  title: string;
  fields: string[];
  style: SectionStyle;
  layout: 'single-column' | 'two-column' | 'grid';
  visibility?: boolean;
};

export type Page = {
  pageId: string;
  title: string;
  order: number;
  layout: 'single-column' | 'two-column' | 'grid';
  sections: string[];
};

export type ResumeTemplate = {
  id: string;
  creatorId: string;
  name: string;
  category: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
  };
  fonts: string[];
  pages: Page[];
  sections: Section[];
  assetUrls?: string[];
  downloadableFileUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Font = {
  id: string;
  creatorId: string;
  name: string;
  url: string;
};
