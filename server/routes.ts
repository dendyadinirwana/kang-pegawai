import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEmployeeSchema, insertExperienceSchema, insertWorkOutputSchema, insertProjectSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/employees", async (_req, res) => { res.json(await storage.getEmployees()); });
  app.get("/api/employees/:id", async (req, res) => {
    const e = await storage.getEmployee(req.params.id);
    if (!e) return res.status(404).json({ message: "Employee not found" });
    res.json(e);
  });
  app.post("/api/employees", async (req, res) => {
    const p = insertEmployeeSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    res.status(201).json(await storage.createEmployee(p.data));
  });
  app.patch("/api/employees/:id", async (req, res) => {
    const p = insertEmployeeSchema.partial().safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    const e = await storage.updateEmployee(req.params.id, p.data);
    if (!e) return res.status(404).json({ message: "Employee not found" });
    res.json(e);
  });
  app.delete("/api/employees/:id", async (req, res) => {
    if (!(await storage.deleteEmployee(req.params.id))) return res.status(404).json({ message: "Not found" });
    res.status(204).send();
  });

  app.get("/api/experiences", async (req, res) => {
    const employeeId = req.query.employeeId as string | undefined;
    res.json(await storage.getExperiences(employeeId));
  });
  app.get("/api/experiences/:id", async (req, res) => {
    const e = await storage.getExperience(req.params.id);
    if (!e) return res.status(404).json({ message: "Experience not found" });
    res.json(e);
  });
  app.post("/api/experiences", async (req, res) => {
    const p = insertExperienceSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    res.status(201).json(await storage.createExperience(p.data));
  });
  app.patch("/api/experiences/:id", async (req, res) => {
    const p = insertExperienceSchema.partial().safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    const e = await storage.updateExperience(req.params.id, p.data);
    if (!e) return res.status(404).json({ message: "Experience not found" });
    res.json(e);
  });
  app.delete("/api/experiences/:id", async (req, res) => {
    if (!(await storage.deleteExperience(req.params.id))) return res.status(404).json({ message: "Not found" });
    res.status(204).send();
  });

  app.get("/api/work-outputs", async (req, res) => {
    const employeeId = req.query.employeeId as string | undefined;
    res.json(await storage.getWorkOutputs(employeeId));
  });
  app.get("/api/work-outputs/:id", async (req, res) => {
    const o = await storage.getWorkOutput(req.params.id);
    if (!o) return res.status(404).json({ message: "Work output not found" });
    res.json(o);
  });
  app.post("/api/work-outputs", async (req, res) => {
    const p = insertWorkOutputSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    res.status(201).json(await storage.createWorkOutput(p.data));
  });
  app.patch("/api/work-outputs/:id", async (req, res) => {
    const p = insertWorkOutputSchema.partial().safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    const o = await storage.updateWorkOutput(req.params.id, p.data);
    if (!o) return res.status(404).json({ message: "Work output not found" });
    res.json(o);
  });
  app.delete("/api/work-outputs/:id", async (req, res) => {
    if (!(await storage.deleteWorkOutput(req.params.id))) return res.status(404).json({ message: "Not found" });
    res.status(204).send();
  });

  app.get("/api/projects", async (_req, res) => { res.json(await storage.getProjects()); });
  app.get("/api/projects/:id", async (req, res) => {
    const p = await storage.getProject(req.params.id);
    if (!p) return res.status(404).json({ message: "Project not found" });
    res.json(p);
  });
  app.post("/api/projects", async (req, res) => {
    const p = insertProjectSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    res.status(201).json(await storage.createProject(p.data));
  });
  app.patch("/api/projects/:id", async (req, res) => {
    const p = insertProjectSchema.partial().safeParse(req.body);
    if (!p.success) return res.status(400).json({ message: p.error.message });
    const proj = await storage.updateProject(req.params.id, p.data);
    if (!proj) return res.status(404).json({ message: "Project not found" });
    res.json(proj);
  });
  app.delete("/api/projects/:id", async (req, res) => {
    if (!(await storage.deleteProject(req.params.id))) return res.status(404).json({ message: "Not found" });
    res.status(204).send();
  });

  return httpServer;
}
