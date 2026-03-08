import {
  type Employee, type InsertEmployee,
  type Experience, type InsertExperience,
  type WorkOutput, type InsertWorkOutput,
  type Project, type InsertProject,
  type ExportLog, type InsertExportLog,
  type User, type InsertUser,
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;

  getExperiences(employeeId?: string): Promise<Experience[]>;
  getExperience(id: string): Promise<Experience | undefined>;
  createExperience(experience: InsertExperience): Promise<Experience>;
  updateExperience(id: string, updates: Partial<InsertExperience>): Promise<Experience | undefined>;
  deleteExperience(id: string): Promise<boolean>;

  getWorkOutputs(employeeId?: string): Promise<WorkOutput[]>;
  getWorkOutput(id: string): Promise<WorkOutput | undefined>;
  createWorkOutput(output: InsertWorkOutput): Promise<WorkOutput>;
  updateWorkOutput(id: string, updates: Partial<InsertWorkOutput>): Promise<WorkOutput | undefined>;
  deleteWorkOutput(id: string): Promise<boolean>;

  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  getExportLogs(): Promise<ExportLog[]>;
  createExportLog(log: InsertExportLog): Promise<ExportLog>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private employees: Map<string, Employee>;
  private experiences: Map<string, Experience>;
  private workOutputs: Map<string, WorkOutput>;
  private projects: Map<string, Project>;
  private exportLogs: Map<string, ExportLog>;

  constructor() {
    this.users = new Map();
    this.employees = new Map();
    this.experiences = new Map();
    this.workOutputs = new Map();
    this.projects = new Map();
    this.exportLogs = new Map();
    this.seedData();
    this.seedDefaultUserSync();
  }

  private seedDefaultUserSync() {
    const hashed = bcrypt.hashSync("admin123", 10);
    const id = randomUUID();
    this.users.set(id, { id, username: "admin", password: hashed });
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }
  async getUserById(id: string): Promise<User | undefined> { return this.users.get(id); }
  async createUser(u: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashed = await bcrypt.hash(u.password, 10);
    const user: User = { id, username: u.username, password: hashed };
    this.users.set(id, user);
    return user;
  }

  async getEmployees(): Promise<Employee[]> { return Array.from(this.employees.values()); }
  async getEmployee(id: string): Promise<Employee | undefined> { return this.employees.get(id); }
  async createEmployee(e: InsertEmployee): Promise<Employee> { const id = randomUUID(); const emp: Employee = { ...e, id }; this.employees.set(id, emp); return emp; }
  async updateEmployee(id: string, u: Partial<InsertEmployee>): Promise<Employee | undefined> { const e = this.employees.get(id); if (!e) return undefined; const up = { ...e, ...u }; this.employees.set(id, up); return up; }
  async deleteEmployee(id: string): Promise<boolean> { return this.employees.delete(id); }

  async getExperiences(employeeId?: string): Promise<Experience[]> {
    const all = Array.from(this.experiences.values());
    return employeeId ? all.filter(e => e.employeeId === employeeId) : all;
  }
  async getExperience(id: string): Promise<Experience | undefined> { return this.experiences.get(id); }
  async createExperience(e: InsertExperience): Promise<Experience> { const id = randomUUID(); const exp: Experience = { ...e, id }; this.experiences.set(id, exp); return exp; }
  async updateExperience(id: string, u: Partial<InsertExperience>): Promise<Experience | undefined> { const e = this.experiences.get(id); if (!e) return undefined; const up = { ...e, ...u }; this.experiences.set(id, up); return up; }
  async deleteExperience(id: string): Promise<boolean> { return this.experiences.delete(id); }

  async getWorkOutputs(employeeId?: string): Promise<WorkOutput[]> {
    const all = Array.from(this.workOutputs.values());
    return employeeId ? all.filter(o => o.employeeId === employeeId) : all;
  }
  async getWorkOutput(id: string): Promise<WorkOutput | undefined> { return this.workOutputs.get(id); }
  async createWorkOutput(o: InsertWorkOutput): Promise<WorkOutput> { const id = randomUUID(); const wo: WorkOutput = { ...o, id }; this.workOutputs.set(id, wo); return wo; }
  async updateWorkOutput(id: string, u: Partial<InsertWorkOutput>): Promise<WorkOutput | undefined> { const o = this.workOutputs.get(id); if (!o) return undefined; const up = { ...o, ...u }; this.workOutputs.set(id, up); return up; }
  async deleteWorkOutput(id: string): Promise<boolean> { return this.workOutputs.delete(id); }

  async getProjects(): Promise<Project[]> { return Array.from(this.projects.values()); }
  async getProject(id: string): Promise<Project | undefined> { return this.projects.get(id); }
  async createProject(p: InsertProject): Promise<Project> { const id = randomUUID(); const proj: Project = { ...p, id }; this.projects.set(id, proj); return proj; }
  async updateProject(id: string, u: Partial<InsertProject>): Promise<Project | undefined> { const p = this.projects.get(id); if (!p) return undefined; const up = { ...p, ...u }; this.projects.set(id, up); return up; }
  async deleteProject(id: string): Promise<boolean> { return this.projects.delete(id); }

  async getExportLogs(): Promise<ExportLog[]> { return Array.from(this.exportLogs.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); }
  async createExportLog(l: InsertExportLog): Promise<ExportLog> { const id = randomUUID(); const log: ExportLog = { ...l, id }; this.exportLogs.set(id, log); return log; }

  private seedData() {
    const empIds: string[] = [];
    const employees: Omit<Employee, "id">[] = [
      {
        employeeId: "EMP-001", fullName: "Sophia Chen", profilePhoto: "", email: "sophia.chen@company.com", phone: "+1 (415) 555-0142", title: "Senior Product Designer", division: "Design", employmentStatus: "active", workLocation: "San Francisco, CA", joinDate: "2021-03-15",
        bio: "Sophia is a product designer with over 8 years of experience in creating human-centered digital experiences. She specializes in design systems, accessibility, and interaction design. Previously at Figma and Airbnb, she brings a deep understanding of scalable design patterns and user research methodologies.",
        skills: ["UI/UX Design", "Design Systems", "Figma", "Prototyping", "User Research", "Accessibility"], interests: ["Typography", "Architecture", "Ceramics", "Hiking"], tools: ["Figma", "Framer", "Notion", "Slack", "Linear"], languages: ["English", "Mandarin"],
        education: [{ degree: "MFA in Interaction Design", institution: "School of Visual Arts", year: "2016" }, { degree: "BA in Graphic Design", institution: "Rhode Island School of Design", year: "2014" }],
        certifications: [{ name: "Google UX Design Certificate", issuer: "Google", year: "2021" }, { name: "Certified Accessibility Specialist", issuer: "IAAP", year: "2022" }],
        linkedIn: "https://linkedin.com/in/sophiachen", portfolio: "https://sophiachen.design",
        atsSummary: "Senior product designer with 8+ years in design systems, accessibility, and interaction design. Led design for multiple enterprise SaaS products serving 100K+ users."
      },
      {
        employeeId: "EMP-002", fullName: "Marcus Johnson", profilePhoto: "", email: "marcus.johnson@company.com", phone: "+1 (212) 555-0198", title: "Staff Software Engineer", division: "Engineering", employmentStatus: "active", workLocation: "New York, NY", joinDate: "2020-01-10",
        bio: "Marcus is a staff engineer with expertise in distributed systems and backend architecture. He leads the platform team and has been instrumental in migrating the company's infrastructure to a microservices architecture.",
        skills: ["Go", "Kubernetes", "PostgreSQL", "System Design", "gRPC", "Terraform"], interests: ["Open Source", "Chess", "Jazz Music", "Running"], tools: ["VS Code", "Docker", "AWS", "GitHub", "DataDog"], languages: ["English", "French"],
        education: [{ degree: "MS in Computer Science", institution: "MIT", year: "2018" }, { degree: "BS in Computer Science", institution: "Howard University", year: "2016" }],
        certifications: [{ name: "AWS Solutions Architect", issuer: "Amazon Web Services", year: "2021" }, { name: "Certified Kubernetes Administrator", issuer: "CNCF", year: "2022" }],
        linkedIn: "https://linkedin.com/in/marcusjohnson", portfolio: "https://github.com/marcusj",
        atsSummary: "Staff software engineer specializing in distributed systems, backend architecture, and cloud infrastructure. Led migration to microservices architecture achieving 99.99% uptime."
      },
      {
        employeeId: "EMP-003", fullName: "Amara Okafor", profilePhoto: "", email: "amara.okafor@company.com", phone: "+1 (312) 555-0167", title: "VP of People Operations", division: "Human Resources", employmentStatus: "active", workLocation: "Chicago, IL", joinDate: "2019-06-01",
        bio: "Amara leads the people operations function with a focus on building inclusive workplace cultures. She has implemented employee engagement programs that increased retention by 35%.",
        skills: ["People Strategy", "Organizational Design", "DEI", "Talent Acquisition", "Compensation Design", "Employee Relations"], interests: ["Mentorship", "Public Speaking", "Yoga", "Travel"], tools: ["Workday", "Greenhouse", "Lattice", "Slack", "Google Workspace"], languages: ["English", "Igbo", "Yoruba"],
        education: [{ degree: "MBA", institution: "Kellogg School of Management", year: "2015" }, { degree: "BA in Psychology", institution: "Spelman College", year: "2012" }],
        certifications: [{ name: "SHRM-SCP", issuer: "SHRM", year: "2020" }, { name: "Certified Compensation Professional", issuer: "WorldatWork", year: "2021" }],
        linkedIn: "https://linkedin.com/in/amaraokafor",
        atsSummary: "VP of People Operations with 10+ years in HR leadership. Built DEI programs from scratch, improved retention by 35%."
      },
      {
        employeeId: "EMP-004", fullName: "Liam Fitzgerald", profilePhoto: "", email: "liam.fitzgerald@company.com", phone: "+1 (617) 555-0134", title: "Data Science Lead", division: "Engineering", employmentStatus: "active", workLocation: "Boston, MA", joinDate: "2021-09-20",
        bio: "Liam leads the data science team, focusing on machine learning models that power the company's recommendation engine and fraud detection systems.",
        skills: ["Python", "Machine Learning", "PyTorch", "SQL", "Statistical Modeling", "MLOps"], interests: ["Research Papers", "Surfing", "Cooking", "Board Games"], tools: ["Jupyter", "VS Code", "MLflow", "Snowflake", "dbt"], languages: ["English", "Irish"],
        education: [{ degree: "PhD in Machine Learning", institution: "Stanford University", year: "2019" }, { degree: "BS in Mathematics", institution: "Trinity College Dublin", year: "2015" }],
        certifications: [{ name: "TensorFlow Developer Certificate", issuer: "Google", year: "2021" }],
        linkedIn: "https://linkedin.com/in/liamfitzgerald", portfolio: "https://scholar.google.com/liamfitz",
        atsSummary: "Data Science Lead with PhD in ML from Stanford. Published researcher in NeurIPS and ICML."
      },
      {
        employeeId: "EMP-005", fullName: "Elena Rodriguez", profilePhoto: "", email: "elena.rodriguez@company.com", phone: "+1 (305) 555-0189", title: "Head of Marketing", division: "Marketing", employmentStatus: "active", workLocation: "Miami, FL", joinDate: "2020-11-02",
        bio: "Elena oversees the company's brand strategy, content marketing, and demand generation efforts. She has grown organic traffic by 400%.",
        skills: ["Brand Strategy", "Content Marketing", "SEO", "Analytics", "Campaign Management", "Social Media"], interests: ["Photography", "Salsa Dancing", "Creative Writing", "Wine Tasting"], tools: ["HubSpot", "Google Analytics", "Figma", "Canva", "Ahrefs"], languages: ["English", "Spanish", "Portuguese"],
        education: [{ degree: "MBA in Marketing", institution: "Columbia Business School", year: "2017" }, { degree: "BA in Communications", institution: "University of Miami", year: "2014" }],
        certifications: [{ name: "Google Analytics Certification", issuer: "Google", year: "2022" }, { name: "HubSpot Inbound Marketing", issuer: "HubSpot", year: "2021" }],
        linkedIn: "https://linkedin.com/in/elenarodriguez", portfolio: "https://elenarodriguez.com",
        atsSummary: "Head of Marketing with expertise in brand strategy, content marketing, and demand generation. Grew organic traffic by 400%."
      },
      {
        employeeId: "EMP-006", fullName: "Raj Patel", profilePhoto: "", email: "raj.patel@company.com", phone: "+1 (408) 555-0156", title: "Senior Frontend Engineer", division: "Engineering", employmentStatus: "remote", workLocation: "Remote - Austin, TX", joinDate: "2022-02-14",
        bio: "Raj is a frontend specialist with deep expertise in React ecosystems and performance optimization. He architected the company's design system and component library.",
        skills: ["React", "TypeScript", "Next.js", "CSS Architecture", "Performance", "Web Accessibility"], interests: ["Open Source", "Cricket", "Meditation", "Astronomy"], tools: ["VS Code", "Storybook", "Chromatic", "GitHub", "Figma"], languages: ["English", "Hindi", "Gujarati"],
        education: [{ degree: "MS in Computer Science", institution: "Georgia Tech", year: "2020" }, { degree: "BTech in Information Technology", institution: "IIT Bombay", year: "2018" }],
        certifications: [{ name: "Meta Frontend Developer", issuer: "Meta", year: "2022" }],
        linkedIn: "https://linkedin.com/in/rajpatel", portfolio: "https://rajpatel.dev",
        atsSummary: "Senior frontend engineer specializing in React, TypeScript, and design systems. Built component library used across 12 internal applications."
      },
      {
        employeeId: "EMP-007", fullName: "Isabella Moreau", profilePhoto: "", email: "isabella.moreau@company.com", phone: "+1 (646) 555-0123", title: "Finance Director", division: "Finance", employmentStatus: "active", workLocation: "New York, NY", joinDate: "2020-04-01",
        bio: "Isabella manages financial planning, budgeting, and reporting. She improved forecasting accuracy by 25% and led the Series C financial due diligence.",
        skills: ["Financial Planning", "FP&A", "Revenue Modeling", "Budgeting", "Compliance", "Investor Relations"], interests: ["Wine Collecting", "Theater", "Cycling", "Philosophy"], tools: ["Excel", "Tableau", "NetSuite", "Stripe", "QuickBooks"], languages: ["English", "French", "Italian"],
        education: [{ degree: "MBA in Finance", institution: "Wharton School", year: "2016" }, { degree: "BS in Economics", institution: "Sciences Po Paris", year: "2013" }],
        certifications: [{ name: "CFA Charterholder", issuer: "CFA Institute", year: "2019" }, { name: "CPA", issuer: "AICPA", year: "2017" }],
        linkedIn: "https://linkedin.com/in/isabellamoreau",
        atsSummary: "Finance Director with CFA and CPA credentials. Led Series C due diligence, improved forecasting accuracy by 25%."
      },
      {
        employeeId: "EMP-008", fullName: "James Nakamura", profilePhoto: "", email: "james.nakamura@company.com", phone: "+1 (206) 555-0178", title: "DevOps Lead", division: "Engineering", employmentStatus: "active", workLocation: "Seattle, WA", joinDate: "2021-07-12",
        bio: "James leads the DevOps and SRE team. He has reduced deployment times from 45 minutes to 3 minutes and implemented comprehensive monitoring.",
        skills: ["AWS", "Terraform", "CI/CD", "Docker", "Monitoring", "Linux"], interests: ["Home Automation", "Woodworking", "Photography", "Camping"], tools: ["Terraform", "GitHub Actions", "Prometheus", "Grafana", "PagerDuty"], languages: ["English", "Japanese"],
        education: [{ degree: "BS in Computer Engineering", institution: "University of Washington", year: "2017" }],
        certifications: [{ name: "AWS DevOps Engineer Professional", issuer: "Amazon Web Services", year: "2022" }, { name: "HashiCorp Terraform Associate", issuer: "HashiCorp", year: "2021" }],
        linkedIn: "https://linkedin.com/in/jamesnakamura", portfolio: "https://github.com/jnakamura",
        atsSummary: "DevOps Lead specializing in CI/CD, infrastructure automation, and observability. Reduced deployment times by 93%."
      },
      {
        employeeId: "EMP-009", fullName: "Priya Sharma", profilePhoto: "", email: "priya.sharma@company.com", phone: "+1 (512) 555-0145", title: "Product Manager", division: "Product", employmentStatus: "active", workLocation: "Austin, TX", joinDate: "2022-01-03",
        bio: "Priya manages the core product platform, driving strategy and execution for features used by over 500K monthly active users.",
        skills: ["Product Strategy", "Roadmapping", "A/B Testing", "Data Analysis", "User Stories", "Stakeholder Management"], interests: ["Podcasting", "Rock Climbing", "Reading", "Volunteering"], tools: ["Jira", "Amplitude", "Mixpanel", "Notion", "Miro"], languages: ["English", "Hindi", "Tamil"],
        education: [{ degree: "MBA", institution: "Harvard Business School", year: "2019" }, { degree: "BS in Engineering", institution: "IIT Delhi", year: "2016" }],
        certifications: [{ name: "Certified Scrum Product Owner", issuer: "Scrum Alliance", year: "2021" }],
        linkedIn: "https://linkedin.com/in/priyasharma",
        atsSummary: "Product Manager driving strategy for platform serving 500K+ MAUs. MBA from Harvard."
      },
      {
        employeeId: "EMP-010", fullName: "Oliver Bennett", profilePhoto: "", email: "oliver.bennett@company.com", phone: "+1 (720) 555-0112", title: "UX Researcher", division: "Design", employmentStatus: "on-leave", workLocation: "Denver, CO", joinDate: "2022-05-16",
        bio: "Oliver conducts qualitative and quantitative user research to inform product decisions. He established the company's research practice.",
        skills: ["User Research", "Usability Testing", "Survey Design", "Qualitative Analysis", "Journey Mapping", "Ethnography"], interests: ["Mountain Biking", "Documentary Films", "Birdwatching", "Gardening"], tools: ["UserTesting", "Dovetail", "Optimal Workshop", "Figma", "Miro"], languages: ["English", "German"],
        education: [{ degree: "MA in Human-Computer Interaction", institution: "Carnegie Mellon", year: "2020" }, { degree: "BA in Cognitive Science", institution: "UC Berkeley", year: "2018" }],
        certifications: [{ name: "UXQB Certified Professional", issuer: "UXQB", year: "2022" }],
        linkedIn: "https://linkedin.com/in/oliverbennett",
        atsSummary: "UX Researcher with expertise in mixed-methods research. Built research practice from ground up."
      },
      {
        employeeId: "EMP-011", fullName: "Sarah Kim", profilePhoto: "", email: "sarah.kim@company.com", phone: "+1 (213) 555-0199", title: "Legal Counsel", division: "Legal", employmentStatus: "active", workLocation: "Los Angeles, CA", joinDate: "2021-11-08",
        bio: "Sarah handles legal affairs including contracts, IP, compliance, and data privacy. Negotiated enterprise contracts worth over $50M.",
        skills: ["Contract Law", "IP Law", "Data Privacy", "GDPR", "CCPA", "Corporate Governance"], interests: ["Art Galleries", "Tennis", "Historical Fiction", "Cooking"], tools: ["DocuSign", "Ironclad", "Google Workspace", "Westlaw", "Slack"], languages: ["English", "Korean"],
        education: [{ degree: "JD", institution: "UCLA School of Law", year: "2016" }, { degree: "BA in Political Science", institution: "UC Berkeley", year: "2013" }],
        certifications: [{ name: "Certified Information Privacy Professional", issuer: "IAPP", year: "2021" }],
        linkedIn: "https://linkedin.com/in/sarahkim",
        atsSummary: "Legal Counsel specializing in tech contracts, IP, and data privacy. Ensured GDPR/CCPA compliance."
      },
      {
        employeeId: "EMP-012", fullName: "Daniel Okonkwo", profilePhoto: "", email: "daniel.okonkwo@company.com", phone: "+1 (404) 555-0187", title: "Backend Engineer", division: "Engineering", employmentStatus: "contract", workLocation: "Atlanta, GA", joinDate: "2023-03-01",
        bio: "Daniel specializes in API development and database optimization. He improved query performance by 60% across critical endpoints.",
        skills: ["Node.js", "Python", "PostgreSQL", "Redis", "REST APIs", "GraphQL"], interests: ["Music Production", "Basketball", "Game Development", "Podcasts"], tools: ["VS Code", "Postman", "Docker", "Redis", "GitHub"], languages: ["English", "Igbo"],
        education: [{ degree: "BS in Computer Science", institution: "Georgia Tech", year: "2021" }],
        certifications: [{ name: "MongoDB Developer Associate", issuer: "MongoDB", year: "2023" }],
        linkedIn: "https://linkedin.com/in/danielokonkwo", portfolio: "https://github.com/dokonkwo",
        atsSummary: "Backend engineer specializing in API development and database optimization. Improved query performance by 60%."
      },
      {
        employeeId: "EMP-013", fullName: "Maya Lindqvist", profilePhoto: "", email: "maya.lindqvist@company.com", phone: "+1 (503) 555-0165", title: "Content Strategist", division: "Marketing", employmentStatus: "active", workLocation: "Portland, OR", joinDate: "2022-08-22",
        bio: "Maya develops content strategies that align with brand goals. She increased engagement by 150% and established the company's voice.",
        skills: ["Content Strategy", "Copywriting", "SEO", "Editorial Planning", "Brand Voice", "Analytics"], interests: ["Creative Writing", "Nordic Noir", "Pottery", "Skiing"], tools: ["WordPress", "Ahrefs", "Grammarly", "Notion", "Buffer"], languages: ["English", "Swedish", "Norwegian"],
        education: [{ degree: "MA in Journalism", institution: "Columbia University", year: "2019" }, { degree: "BA in English Literature", institution: "Uppsala University", year: "2017" }],
        certifications: [{ name: "Content Marketing Certification", issuer: "HubSpot", year: "2022" }],
        linkedIn: "https://linkedin.com/in/mayalindqvist", portfolio: "https://mayawrites.com",
        atsSummary: "Content Strategist with journalism background. Increased engagement by 150%."
      },
      {
        employeeId: "EMP-014", fullName: "Carlos Mendez", profilePhoto: "", email: "carlos.mendez@company.com", phone: "+1 (602) 555-0143", title: "Sales Director", division: "Sales", employmentStatus: "active", workLocation: "Phoenix, AZ", joinDate: "2020-08-15",
        bio: "Carlos leads the enterprise sales team, managing a pipeline of over $20M annually. Consistently exceeded quarterly targets by 15-25%.",
        skills: ["Enterprise Sales", "Pipeline Management", "Negotiation", "CRM", "Sales Strategy", "Account Management"], interests: ["Golf", "Travel", "History", "Wine"], tools: ["Salesforce", "Gong", "LinkedIn Sales Navigator", "Zoom", "Slack"], languages: ["English", "Spanish"],
        education: [{ degree: "MBA", institution: "Arizona State University", year: "2017" }, { degree: "BS in Business Administration", institution: "ITESM Mexico", year: "2014" }],
        certifications: [{ name: "Certified Sales Professional", issuer: "NASP", year: "2020" }],
        linkedIn: "https://linkedin.com/in/carlosmendez",
        atsSummary: "Sales Director managing $20M+ annual pipeline. Built enterprise sales playbook from scratch."
      },
      {
        employeeId: "EMP-015", fullName: "Aisha Rahman", profilePhoto: "", email: "aisha.rahman@company.com", phone: "+1 (469) 555-0176", title: "Security Engineer", division: "Engineering", employmentStatus: "active", workLocation: "Dallas, TX", joinDate: "2022-04-11",
        bio: "Aisha focuses on application security, penetration testing, and security architecture. She established the company's bug bounty program.",
        skills: ["Application Security", "Penetration Testing", "Security Architecture", "OWASP", "Incident Response", "Cryptography"], interests: ["CTF Competitions", "Rock Climbing", "Science Fiction", "Volunteering"], tools: ["Burp Suite", "Splunk", "Snyk", "GitHub Advanced Security", "1Password"], languages: ["English", "Bengali", "Arabic"],
        education: [{ degree: "MS in Cybersecurity", institution: "NYU Tandon", year: "2020" }, { degree: "BS in Computer Science", institution: "University of Dhaka", year: "2017" }],
        certifications: [{ name: "OSCP", issuer: "Offensive Security", year: "2021" }, { name: "CEH", issuer: "EC-Council", year: "2020" }],
        linkedIn: "https://linkedin.com/in/aisharahman",
        atsSummary: "Security Engineer specializing in application security and penetration testing. OSCP certified."
      },
      {
        employeeId: "EMP-016", fullName: "Thomas Wright", profilePhoto: "", email: "thomas.wright@company.com", phone: "+1 (704) 555-0154", title: "Customer Success Manager", division: "Sales", employmentStatus: "remote", workLocation: "Remote - Charlotte, NC", joinDate: "2021-12-06",
        bio: "Thomas manages relationships with the company's top 50 enterprise accounts. Achieved 97% retention rate and drove 40% of upsell revenue.",
        skills: ["Customer Success", "Account Management", "Retention Strategy", "Upselling", "Onboarding", "QBR Management"], interests: ["Golf", "Grilling", "Home Renovation", "Sports Analytics"], tools: ["Gainsight", "Salesforce", "Zoom", "Loom", "Notion"], languages: ["English"],
        education: [{ degree: "BS in Business Management", institution: "UNC Chapel Hill", year: "2018" }],
        certifications: [{ name: "Certified Customer Success Manager", issuer: "SuccessHACKER", year: "2022" }],
        linkedIn: "https://linkedin.com/in/thomaswright",
        atsSummary: "Customer Success Manager with 97% retention rate across top 50 enterprise accounts."
      },
      {
        employeeId: "EMP-017", fullName: "Yuki Tanaka", profilePhoto: "", email: "yuki.tanaka@company.com", phone: "+1 (415) 555-0191", title: "Mobile Engineer", division: "Engineering", employmentStatus: "active", workLocation: "San Francisco, CA", joinDate: "2022-06-27",
        bio: "Yuki develops and maintains the company's iOS and Android applications using React Native. She has shipped 15 major releases.",
        skills: ["React Native", "iOS", "Android", "TypeScript", "Mobile UI", "App Performance"], interests: ["Anime", "Piano", "Hiking", "Coffee"], tools: ["Xcode", "Android Studio", "VS Code", "Firebase", "Sentry"], languages: ["English", "Japanese"],
        education: [{ degree: "BS in Software Engineering", institution: "University of Tokyo", year: "2020" }],
        certifications: [{ name: "React Native Certification", issuer: "Udacity", year: "2021" }],
        linkedIn: "https://linkedin.com/in/yukitanaka", portfolio: "https://github.com/ytanaka",
        atsSummary: "Mobile engineer specializing in React Native cross-platform development. Shipped 15 major releases."
      },
      {
        employeeId: "EMP-018", fullName: "Rachel Cooper", profilePhoto: "", email: "rachel.cooper@company.com", phone: "+1 (303) 555-0138", title: "HR Generalist", division: "Human Resources", employmentStatus: "active", workLocation: "Denver, CO", joinDate: "2023-01-09",
        bio: "Rachel supports the full employee lifecycle from onboarding to offboarding. Boosted employee satisfaction scores by 20%.",
        skills: ["Onboarding", "Benefits Administration", "Employee Relations", "Event Planning", "HRIS", "Compliance"], interests: ["Baking", "Hiking", "Book Club", "Volunteering"], tools: ["Workday", "Greenhouse", "Slack", "Google Workspace", "BambooHR"], languages: ["English", "Spanish"],
        education: [{ degree: "BA in Human Resources Management", institution: "University of Colorado", year: "2021" }],
        certifications: [{ name: "PHR", issuer: "HRCI", year: "2023" }],
        linkedIn: "https://linkedin.com/in/rachelcooper",
        atsSummary: "HR Generalist managing full employee lifecycle. Boosted employee satisfaction by 20%."
      }
    ];

    employees.forEach((emp) => {
      const id = randomUUID();
      this.employees.set(id, { ...emp, id });
      empIds.push(id);
    });

    const experiences: Omit<Experience, "id">[] = [
      { employeeId: empIds[0], company: "Figma", role: "Product Designer", startDate: "2018-06-01", endDate: "2021-02-28", description: "Led design for collaboration features used by millions of designers worldwide.", achievements: ["Redesigned real-time collaboration UI increasing adoption by 40%", "Created Figma's first accessibility audit framework", "Mentored 3 junior designers to senior roles"] },
      { employeeId: empIds[0], company: "Airbnb", role: "UX Designer", startDate: "2016-08-01", endDate: "2018-05-31", description: "Designed guest and host experience flows for the booking platform.", achievements: ["Improved booking conversion by 12% through checkout redesign", "Built design system components used across 8 product teams"] },
      { employeeId: empIds[1], company: "Stripe", role: "Senior Software Engineer", startDate: "2018-09-01", endDate: "2019-12-31", description: "Built payment processing infrastructure handling billions in transactions.", achievements: ["Designed distributed ledger system for real-time balance tracking", "Reduced payment processing latency by 35%", "Led team of 5 engineers on API v3 migration"] },
      { employeeId: empIds[1], company: "Google", role: "Software Engineer", startDate: "2016-06-01", endDate: "2018-08-31", description: "Worked on Google Cloud Platform infrastructure and networking.", achievements: ["Implemented auto-scaling algorithms for Cloud Run", "Contributed to open-source Kubernetes networking stack"] },
      { employeeId: empIds[3], company: "DeepMind", role: "Research Scientist", startDate: "2019-01-01", endDate: "2021-08-31", description: "Conducted research on transformer architectures for production ML systems.", achievements: ["Published 3 papers at NeurIPS and ICML", "Built recommendation model improving engagement by 25%", "Developed novel attention mechanism for sparse data"] },
      { employeeId: empIds[4], company: "HubSpot", role: "Marketing Manager", startDate: "2017-03-01", endDate: "2020-10-15", description: "Led content marketing and demand generation for the SMB segment.", achievements: ["Grew blog traffic from 50K to 300K monthly visitors", "Launched email nurture program generating $2M in pipeline"] },
      { employeeId: empIds[5], company: "Vercel", role: "Frontend Engineer", startDate: "2020-04-01", endDate: "2022-01-31", description: "Built Next.js dashboard components and developer tooling.", achievements: ["Created Vercel's analytics dashboard used by 100K+ developers", "Improved Lighthouse scores to 98+ across all pages"] },
      { employeeId: empIds[6], company: "Goldman Sachs", role: "Financial Analyst", startDate: "2013-07-01", endDate: "2016-03-31", description: "Performed financial analysis for tech sector M&A transactions.", achievements: ["Supported $500M+ in M&A deal valuations", "Built financial models adopted as team templates"] },
      { employeeId: empIds[7], company: "Amazon", role: "SRE Engineer", startDate: "2017-06-01", endDate: "2021-06-30", description: "Managed infrastructure for AWS services with 99.99% uptime requirements.", achievements: ["Automated deployment pipeline reducing release time by 80%", "Designed monitoring alerting system for 500+ microservices"] },
      { employeeId: empIds[8], company: "Atlassian", role: "Associate Product Manager", startDate: "2019-08-01", endDate: "2021-12-31", description: "Managed Jira roadmap features for enterprise customers.", achievements: ["Shipped advanced roadmap feature increasing enterprise adoption by 20%", "Conducted 50+ customer interviews shaping product direction"] },
      { employeeId: empIds[10], company: "Wilson Sonsini", role: "Associate Attorney", startDate: "2016-09-01", endDate: "2021-10-31", description: "Practiced technology law focusing on IP and data privacy for startup clients.", achievements: ["Negotiated 100+ technology licensing agreements", "Advised on GDPR compliance for 30+ clients"] },
      { employeeId: empIds[13], company: "Oracle", role: "Enterprise Account Executive", startDate: "2017-01-01", endDate: "2020-07-31", description: "Managed enterprise software sales for Fortune 500 accounts in the Southwest.", achievements: ["Exceeded annual quota by 130% for 3 consecutive years", "Closed largest deal in region history at $4.2M ARR"] },
    ];

    experiences.forEach((exp) => {
      const id = randomUUID();
      this.experiences.set(id, { ...exp, id });
    });

    const projectIds: string[] = [];
    const projects: Omit<Project, "id">[] = [
      { name: "Design System 2.0", description: "Complete overhaul of the company's design system with improved accessibility, dark mode support, and comprehensive component documentation.", startDate: "2024-01-15", endDate: "2024-06-30", status: "completed", ownerId: empIds[0], memberIds: [empIds[0], empIds[5], empIds[9]], deliverables: ["Component library", "Design tokens", "Documentation site", "Migration guide"], tools: ["Figma", "Storybook", "React", "TypeScript"] },
      { name: "Platform Migration", description: "Migration from monolithic architecture to microservices, improving scalability and deployment velocity across all backend services.", startDate: "2024-03-01", endDate: "2024-12-31", status: "active", ownerId: empIds[1], memberIds: [empIds[1], empIds[7], empIds[11], empIds[14]], deliverables: ["Service mesh setup", "API gateway", "Database sharding", "Monitoring dashboard"], tools: ["Go", "Kubernetes", "Terraform", "AWS", "DataDog"] },
      { name: "ML Recommendation Engine", description: "Building a next-generation recommendation engine using transformer architectures to improve content relevance and user engagement.", startDate: "2024-06-01", status: "active", ownerId: empIds[3], memberIds: [empIds[3], empIds[1], empIds[11]], deliverables: ["Training pipeline", "Model serving infrastructure", "A/B testing framework", "Performance benchmarks"], tools: ["Python", "PyTorch", "MLflow", "Kubernetes", "Snowflake"] },
      { name: "Brand Refresh Campaign", description: "Comprehensive brand refresh including new visual identity, messaging framework, and go-to-market campaign across all channels.", startDate: "2024-04-01", endDate: "2024-09-30", status: "completed", ownerId: empIds[4], memberIds: [empIds[4], empIds[12], empIds[0]], deliverables: ["Brand guidelines", "Campaign assets", "Social media kit", "Launch event"], tools: ["Figma", "HubSpot", "Canva", "WordPress"] },
      { name: "Mobile App v3.0", description: "Major mobile app release with redesigned navigation, offline support, and performance improvements targeting 4.9-star app store rating.", startDate: "2024-08-01", status: "active", ownerId: empIds[16], memberIds: [empIds[16], empIds[5], empIds[0]], deliverables: ["Redesigned navigation", "Offline data sync", "Push notification system", "Performance optimization"], tools: ["React Native", "TypeScript", "Firebase", "Xcode", "Android Studio"] },
      { name: "Security Audit Q3", description: "Quarterly security audit covering all production systems, penetration testing, and compliance verification for SOC 2 Type II.", startDate: "2024-07-01", endDate: "2024-09-30", status: "completed", ownerId: empIds[14], memberIds: [empIds[14], empIds[7], empIds[1]], deliverables: ["Vulnerability report", "Remediation plan", "Compliance documentation", "Security training materials"], tools: ["Burp Suite", "Snyk", "Splunk", "GitHub Advanced Security"] },
      { name: "Enterprise Sales Playbook", description: "Development of comprehensive sales methodology and training materials for the enterprise sales team expansion.", startDate: "2024-05-01", endDate: "2024-08-31", status: "completed", ownerId: empIds[13], memberIds: [empIds[13], empIds[15], empIds[4]], deliverables: ["Sales playbook", "Objection handling guide", "ROI calculator", "Demo scripts"], tools: ["Salesforce", "Gong", "Google Workspace", "Notion"] },
      { name: "People Analytics Dashboard", description: "Internal dashboard providing real-time insights into employee engagement, retention metrics, and workforce planning data.", startDate: "2024-09-01", status: "planning", ownerId: empIds[2], memberIds: [empIds[2], empIds[17], empIds[3]], deliverables: ["Dashboard wireframes", "Data pipeline", "Reporting templates", "Executive summary views"], tools: ["Tableau", "Workday", "Python", "SQL"] },
    ];

    projects.forEach((proj) => {
      const id = randomUUID();
      this.projects.set(id, { ...proj, id });
      projectIds.push(id);
    });

    const workOutputs: Omit<WorkOutput, "id">[] = [
      { employeeId: empIds[0], title: "Design System Documentation", category: "Documentation", description: "Comprehensive documentation for the new design system including usage guidelines, component specs, and migration paths.", date: "2024-06-15", projectId: projectIds[0], contributionSummary: "Authored all component documentation and created interactive examples for the new design system." },
      { employeeId: empIds[0], title: "Accessibility Audit Report", category: "Report", description: "Full WCAG 2.1 AA compliance audit of the main product with remediation recommendations.", date: "2024-04-20", contributionSummary: "Conducted complete accessibility audit and created remediation roadmap prioritized by impact." },
      { employeeId: empIds[1], title: "API Gateway Architecture", category: "Technical Design", description: "Architecture document for the new API gateway supporting rate limiting, auth, and request routing.", date: "2024-05-10", projectId: projectIds[1], contributionSummary: "Designed and documented the complete API gateway architecture including failover strategies." },
      { employeeId: empIds[1], title: "Microservices Migration Guide", category: "Documentation", description: "Step-by-step guide for teams migrating from monolith to microservices.", date: "2024-07-22", projectId: projectIds[1], contributionSummary: "Created the definitive migration playbook used by all engineering teams." },
      { employeeId: empIds[3], title: "Recommendation Model v2 Research", category: "Research", description: "Research paper on transformer-based recommendations with benchmark results.", date: "2024-08-05", projectId: projectIds[2], contributionSummary: "Led research and authored internal paper on novel recommendation approach achieving 18% improvement." },
      { employeeId: empIds[3], title: "MLOps Pipeline Design", category: "Technical Design", description: "End-to-end ML pipeline design for model training, evaluation, and deployment.", date: "2024-07-15", projectId: projectIds[2], contributionSummary: "Designed automated ML pipeline reducing model deployment time from days to hours." },
      { employeeId: empIds[4], title: "Brand Guidelines v3", category: "Creative", description: "Updated brand guidelines reflecting new visual identity, tone of voice, and usage rules.", date: "2024-09-01", projectId: projectIds[3], contributionSummary: "Led creation of comprehensive brand guidelines adopted across all departments." },
      { employeeId: empIds[4], title: "Q3 Campaign Performance Report", category: "Report", description: "Analysis of Q3 marketing campaigns including ROI, attribution, and recommendations for Q4.", date: "2024-10-05", contributionSummary: "Analyzed campaign data and presented actionable insights to leadership team." },
      { employeeId: empIds[5], title: "Component Library npm Package", category: "Code", description: "Published internal npm package for the shared component library with full TypeScript support.", date: "2024-05-28", projectId: projectIds[0], contributionSummary: "Built and published the component library package with CI/CD integration and versioning." },
      { employeeId: empIds[7], title: "CI/CD Pipeline Optimization", category: "Technical Design", description: "Redesigned CI/CD pipeline reducing build times by 60% and improving deployment reliability.", date: "2024-06-20", projectId: projectIds[1], contributionSummary: "Optimized the complete CI/CD pipeline with parallel builds and caching strategies." },
      { employeeId: empIds[12], title: "Content Strategy Framework", category: "Documentation", description: "Framework for content planning, creation, and distribution across all marketing channels.", date: "2024-07-10", projectId: projectIds[3], contributionSummary: "Developed content strategy framework now used for all editorial planning." },
      { employeeId: empIds[13], title: "Enterprise Sales Playbook", category: "Documentation", description: "Complete sales methodology guide including discovery, demo, negotiation, and close strategies.", date: "2024-08-15", projectId: projectIds[6], contributionSummary: "Authored the enterprise sales playbook based on analysis of 200+ closed deals." },
      { employeeId: empIds[14], title: "Penetration Test Report Q3", category: "Report", description: "Comprehensive penetration testing results for all production systems with severity ratings.", date: "2024-09-25", projectId: projectIds[5], contributionSummary: "Conducted full penetration test and documented 15 findings with remediation steps." },
      { employeeId: empIds[16], title: "Mobile App Performance Audit", category: "Report", description: "Performance analysis of the mobile app with optimization recommendations for v3.0.", date: "2024-09-10", projectId: projectIds[4], contributionSummary: "Identified and documented 12 performance bottlenecks with concrete optimization strategies." },
      { employeeId: empIds[8], title: "Product Roadmap Q4 2024", category: "Documentation", description: "Detailed product roadmap for Q4 with prioritized features, timelines, and success metrics.", date: "2024-09-20", contributionSummary: "Created comprehensive Q4 roadmap aligning engineering capacity with business priorities." },
      { employeeId: empIds[11], title: "API Performance Benchmark", category: "Research", description: "Benchmarking study comparing different caching strategies for API response optimization.", date: "2024-08-30", projectId: projectIds[1], contributionSummary: "Ran comprehensive benchmarks and recommended Redis caching strategy adopted by the team." },
    ];

    workOutputs.forEach((wo) => {
      const id = randomUUID();
      this.workOutputs.set(id, { ...wo, id });
    });
  }
}

export const storage = new MemStorage();
