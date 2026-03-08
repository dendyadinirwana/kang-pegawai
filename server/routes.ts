import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEmployeeSchema, insertExperienceSchema, insertWorkOutputSchema, insertProjectSchema, insertUserSchema } from "@shared/schema";
import * as XLSX from "xlsx";
import bcrypt from "bcryptjs";

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/auth/login", async (req, res) => {
    const parsed = insertUserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Username and password are required" });
    const { username, password } = parsed.data;
    const user = await storage.getUserByUsername(username);
    if (!user) return res.status(401).json({ message: "Invalid username or password" });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid username or password" });
    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ message: "Session error" });
      req.session.userId = user.id;
      res.json({ id: user.id, username: user.username });
    });
  });

  app.post("/api/auth/register", async (req, res) => {
    const parsed = insertUserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Username (min 3 chars) and password (min 6 chars) are required" });
    const { username, password } = parsed.data;
    const existing = await storage.getUserByUsername(username);
    if (existing) return res.status(409).json({ message: "Username already taken" });
    const user = await storage.createUser({ username, password });
    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ message: "Session error" });
      req.session.userId = user.id;
      res.json({ id: user.id, username: user.username });
    });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });
    res.json({ id: req.session.userId });
  });

  app.use("/api", (req, res, next) => {
    if (req.path.startsWith("/auth")) return next();
    requireAuth(req, res, next);
  });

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

  app.get("/api/export-logs", async (_req, res) => { res.json(await storage.getExportLogs()); });

  app.get("/api/exports/employees", async (req, res) => {
    try {
      const division = req.query.division as string | undefined;
      const skill = req.query.skill as string | undefined;

      let employees = await storage.getEmployees();
      const filtersUsed: Record<string, string> = {};

      if (division && division !== "all") {
        employees = employees.filter(e => e.division === division);
        filtersUsed.division = division;
      }
      if (skill && skill !== "all") {
        employees = employees.filter(e => e.skills.some(s => s.toLowerCase() === skill.toLowerCase()));
        filtersUsed.skill = skill;
      }

      const rows = employees.map(e => ({
        "Employee ID": e.employeeId,
        "Full Name": e.fullName,
        "Email": e.email,
        "Phone": e.phone,
        "Title": e.title,
        "Division": e.division,
        "Status": e.employmentStatus,
        "Work Location": e.workLocation,
        "Join Date": e.joinDate,
        "Skills": e.skills.join(", "),
        "Languages": e.languages.join(", "),
        "Education": e.education.map(ed => `${ed.degree} - ${ed.institution} (${ed.year})`).join("; "),
        "Certifications": e.certifications.map(c => `${c.name} - ${c.issuer} (${c.year})`).join("; "),
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      const colWidths = Object.keys(rows[0] || {}).map(key => ({ wch: Math.max(key.length, 15) }));
      ws["!cols"] = colWidths;
      XLSX.utils.book_append_sheet(wb, ws, "Employees");

      const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
      const filterSuffix = Object.values(filtersUsed).length > 0 ? `_${Object.values(filtersUsed).join("_")}` : "";
      const fileName = `employees${filterSuffix}_${new Date().toISOString().split("T")[0]}.xlsx`;

      await storage.createExportLog({
        exportType: "employees-xlsx",
        fileName,
        createdAt: new Date().toISOString(),
        filtersUsed: Object.keys(filtersUsed).length > 0 ? filtersUsed : undefined,
        recordCount: rows.length,
      });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
      res.send(Buffer.from(buf));
    } catch (err) {
      res.status(500).json({ message: "Export failed" });
    }
  });

  app.get("/api/exports/projects", async (_req, res) => {
    try {
      const projects = await storage.getProjects();
      const employees = await storage.getEmployees();
      const empMap = new Map(employees.map(e => [e.id, e]));

      const rows = projects.map(p => ({
        "Project Name": p.name,
        "Description": p.description,
        "Status": p.status,
        "Start Date": p.startDate,
        "End Date": p.endDate || "Ongoing",
        "Owner": empMap.get(p.ownerId)?.fullName || "Unknown",
        "Team Members": p.memberIds.map(id => empMap.get(id)?.fullName || "Unknown").join(", "),
        "Deliverables": p.deliverables.join(", "),
        "Tools": p.tools.join(", "),
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      ws["!cols"] = Object.keys(rows[0] || {}).map(key => ({ wch: Math.max(key.length, 15) }));
      XLSX.utils.book_append_sheet(wb, ws, "Projects");

      const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
      const fileName = `projects_${new Date().toISOString().split("T")[0]}.xlsx`;

      await storage.createExportLog({
        exportType: "projects-xlsx",
        fileName,
        createdAt: new Date().toISOString(),
        recordCount: rows.length,
      });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
      res.send(Buffer.from(buf));
    } catch (err) {
      res.status(500).json({ message: "Export failed" });
    }
  });

  app.get("/api/exports/work-outputs", async (_req, res) => {
    try {
      const outputs = await storage.getWorkOutputs();
      const employees = await storage.getEmployees();
      const projects = await storage.getProjects();
      const empMap = new Map(employees.map(e => [e.id, e]));
      const projMap = new Map(projects.map(p => [p.id, p]));

      const rows = outputs.map(o => ({
        "Title": o.title,
        "Category": o.category,
        "Description": o.description,
        "Date": o.date,
        "Author": empMap.get(o.employeeId)?.fullName || "Unknown",
        "Project": o.projectId ? (projMap.get(o.projectId)?.name || "Unknown") : "N/A",
        "Contribution Summary": o.contributionSummary,
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      ws["!cols"] = Object.keys(rows[0] || {}).map(key => ({ wch: Math.max(key.length, 15) }));
      XLSX.utils.book_append_sheet(wb, ws, "Work Outputs");

      const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
      const fileName = `work_outputs_${new Date().toISOString().split("T")[0]}.xlsx`;

      await storage.createExportLog({
        exportType: "work-outputs-xlsx",
        fileName,
        createdAt: new Date().toISOString(),
        recordCount: rows.length,
      });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
      res.send(Buffer.from(buf));
    } catch (err) {
      res.status(500).json({ message: "Export failed" });
    }
  });

  app.get("/api/exports/ats-cv/:employeeId", async (req, res) => {
    try {
      const employee = await storage.getEmployee(req.params.employeeId);
      if (!employee) return res.status(404).json({ message: "Employee not found" });

      const experiences = (await storage.getExperiences(employee.id))
        .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
      const outputs = (await storage.getWorkOutputs(employee.id))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const projects = await storage.getProjects();
      const relatedProjects = projects.filter(p => p.memberIds.includes(employee.id) || p.ownerId === employee.id);

      const wb = XLSX.utils.book_new();

      const summaryData = [
        ["FULL NAME", employee.fullName],
        ["TITLE", employee.title],
        ["EMAIL", employee.email],
        ["PHONE", employee.phone],
        ["LOCATION", employee.workLocation],
        [""],
        ["PROFESSIONAL SUMMARY"],
        [employee.atsSummary],
      ];
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      summaryWs["!cols"] = [{ wch: 25 }, { wch: 60 }];
      XLSX.utils.book_append_sheet(wb, summaryWs, "Summary");

      if (experiences.length > 0) {
        const expRows = experiences.map(e => ({
          "Company": e.company,
          "Role": e.role,
          "Start Date": e.startDate,
          "End Date": e.endDate || "Present",
          "Description": e.description,
          "Achievements": e.achievements.join("; "),
        }));
        const expWs = XLSX.utils.json_to_sheet(expRows);
        expWs["!cols"] = Object.keys(expRows[0]).map(key => ({ wch: Math.max(key.length, 20) }));
        XLSX.utils.book_append_sheet(wb, expWs, "Experience");
      }

      const eduCertData: string[][] = [["EDUCATION"], ["Degree", "Institution", "Year"]];
      employee.education.forEach(e => eduCertData.push([e.degree, e.institution, e.year]));
      eduCertData.push([""]);
      eduCertData.push(["CERTIFICATIONS"], ["Name", "Issuer", "Year"]);
      employee.certifications.forEach(c => eduCertData.push([c.name, c.issuer, c.year]));
      const eduWs = XLSX.utils.aoa_to_sheet(eduCertData);
      eduWs["!cols"] = [{ wch: 40 }, { wch: 30 }, { wch: 10 }];
      XLSX.utils.book_append_sheet(wb, eduWs, "Education & Certs");

      const skillsData: string[][] = [
        ["SKILLS"], [employee.skills.join(", ")],
        [""], ["TOOLS"], [employee.tools.join(", ")],
        [""], ["LANGUAGES"], [employee.languages.join(", ")],
      ];
      const skillsWs = XLSX.utils.aoa_to_sheet(skillsData);
      skillsWs["!cols"] = [{ wch: 80 }];
      XLSX.utils.book_append_sheet(wb, skillsWs, "Skills");

      if (relatedProjects.length > 0) {
        const projRows = relatedProjects.map(p => ({
          "Project": p.name,
          "Role": p.ownerId === employee.id ? "Owner" : "Member",
          "Status": p.status,
          "Description": p.description,
        }));
        const projWs = XLSX.utils.json_to_sheet(projRows);
        projWs["!cols"] = Object.keys(projRows[0]).map(key => ({ wch: Math.max(key.length, 20) }));
        XLSX.utils.book_append_sheet(wb, projWs, "Projects");
      }

      if (outputs.length > 0) {
        const outRows = outputs.map(o => ({
          "Title": o.title,
          "Category": o.category,
          "Date": o.date,
          "Summary": o.contributionSummary,
        }));
        const outWs = XLSX.utils.json_to_sheet(outRows);
        outWs["!cols"] = Object.keys(outRows[0]).map(key => ({ wch: Math.max(key.length, 20) }));
        XLSX.utils.book_append_sheet(wb, outWs, "Work Outputs");
      }

      const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
      const safeName = employee.fullName.replace(/[^a-zA-Z]/g, "_");
      const fileName = `ATS_CV_${safeName}_${new Date().toISOString().split("T")[0]}.xlsx`;

      await storage.createExportLog({
        exportType: "ats-cv",
        fileName,
        createdAt: new Date().toISOString(),
        filtersUsed: { employeeId: employee.id, employeeName: employee.fullName },
        recordCount: 1,
      });

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
      res.send(Buffer.from(buf));
    } catch (err) {
      res.status(500).json({ message: "Export failed" });
    }
  });

  return httpServer;
}
