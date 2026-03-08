import { z } from "zod";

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
