import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  username: z.string().min(3),
  password: z.string().min(6),
});

export const insertUserSchema = userSchema.omit({ id: true });
export type User = z.infer<typeof userSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const employeeSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  fullName: z.string(),
  profilePhoto: z.string(),
  email: z.string().email(),
  phone: z.string(),
  title: z.string(),
  division: z.string(),
  employmentStatus: z.enum(["active", "on-leave", "remote", "contract", "terminated"]),
  workLocation: z.string(),
  joinDate: z.string(),
  bio: z.string(),
  skills: z.array(z.string()),
  interests: z.array(z.string()),
  tools: z.array(z.string()),
  languages: z.array(z.string()),
  education: z.array(z.object({
    degree: z.string(),
    institution: z.string(),
    year: z.string(),
  })),
  certifications: z.array(z.object({
    name: z.string(),
    issuer: z.string(),
    year: z.string(),
  })),
  linkedIn: z.string().optional(),
  portfolio: z.string().optional(),
  atsSummary: z.string(),
});

export const insertEmployeeSchema = employeeSchema.omit({ id: true });
export type Employee = z.infer<typeof employeeSchema>;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;

export const experienceSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  company: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  description: z.string(),
  achievements: z.array(z.string()),
});

export const insertExperienceSchema = experienceSchema.omit({ id: true });
export type Experience = z.infer<typeof experienceSchema>;
export type InsertExperience = z.infer<typeof insertExperienceSchema>;

export const workOutputSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  title: z.string(),
  category: z.string(),
  description: z.string(),
  date: z.string(),
  projectId: z.string().optional(),
  attachmentUrl: z.string().optional(),
  contributionSummary: z.string(),
});

export const insertWorkOutputSchema = workOutputSchema.omit({ id: true });
export type WorkOutput = z.infer<typeof workOutputSchema>;
export type InsertWorkOutput = z.infer<typeof insertWorkOutputSchema>;

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  status: z.enum(["planning", "active", "on-hold", "completed", "cancelled"]),
  ownerId: z.string(),
  memberIds: z.array(z.string()),
  deliverables: z.array(z.string()),
  tools: z.array(z.string()),
});

export const insertProjectSchema = projectSchema.omit({ id: true });
export type Project = z.infer<typeof projectSchema>;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export const exportLogSchema = z.object({
  id: z.string(),
  exportType: z.enum(["ats-cv", "employees-xlsx", "projects-xlsx", "work-outputs-xlsx"]),
  fileName: z.string(),
  createdAt: z.string(),
  filtersUsed: z.record(z.string()).optional(),
  recordCount: z.number(),
});

export const insertExportLogSchema = exportLogSchema.omit({ id: true });
export type ExportLog = z.infer<typeof exportLogSchema>;
export type InsertExportLog = z.infer<typeof insertExportLogSchema>;
