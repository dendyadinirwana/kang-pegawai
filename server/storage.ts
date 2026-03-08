import { type Employee, type InsertEmployee } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private employees: Map<string, Employee>;

  constructor() {
    this.employees = new Map();
    this.seedData();
  }

  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values());
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = { ...insertEmployee, id };
    this.employees.set(id, employee);
    return employee;
  }

  async updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const existing = this.employees.get(id);
    if (!existing) return undefined;
    const updated: Employee = { ...existing, ...updates };
    this.employees.set(id, updated);
    return updated;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }

  private seedData() {
    const employees: Omit<Employee, "id">[] = [
      {
        employeeId: "EMP-001",
        fullName: "Sophia Chen",
        profilePhoto: "",
        email: "sophia.chen@company.com",
        phone: "+1 (415) 555-0142",
        title: "Senior Product Designer",
        division: "Design",
        employmentStatus: "active",
        workLocation: "San Francisco, CA",
        joinDate: "2021-03-15",
        bio: "Sophia is a product designer with over 8 years of experience in creating human-centered digital experiences. She specializes in design systems, accessibility, and interaction design. Previously at Figma and Airbnb, she brings a deep understanding of scalable design patterns and user research methodologies.",
        skills: ["UI/UX Design", "Design Systems", "Figma", "Prototyping", "User Research", "Accessibility"],
        interests: ["Typography", "Architecture", "Ceramics", "Hiking"],
        tools: ["Figma", "Framer", "Notion", "Slack", "Linear"],
        languages: ["English", "Mandarin"],
        education: [
          { degree: "MFA in Interaction Design", institution: "School of Visual Arts", year: "2016" },
          { degree: "BA in Graphic Design", institution: "Rhode Island School of Design", year: "2014" }
        ],
        certifications: [
          { name: "Google UX Design Certificate", issuer: "Google", year: "2021" },
          { name: "Certified Accessibility Specialist", issuer: "IAAP", year: "2022" }
        ],
        linkedIn: "https://linkedin.com/in/sophiachen",
        portfolio: "https://sophiachen.design",
        atsSummary: "Senior product designer with 8+ years in design systems, accessibility, and interaction design. Led design for multiple enterprise SaaS products serving 100K+ users. Strong background in user research, prototyping, and cross-functional collaboration."
      },
      {
        employeeId: "EMP-002",
        fullName: "Marcus Johnson",
        profilePhoto: "",
        email: "marcus.johnson@company.com",
        phone: "+1 (212) 555-0198",
        title: "Staff Software Engineer",
        division: "Engineering",
        employmentStatus: "active",
        workLocation: "New York, NY",
        joinDate: "2020-01-10",
        bio: "Marcus is a staff engineer with expertise in distributed systems and backend architecture. He leads the platform team and has been instrumental in migrating the company's infrastructure to a microservices architecture. His work has improved system reliability to 99.99% uptime.",
        skills: ["Go", "Kubernetes", "PostgreSQL", "System Design", "gRPC", "Terraform"],
        interests: ["Open Source", "Chess", "Jazz Music", "Running"],
        tools: ["VS Code", "Docker", "AWS", "GitHub", "DataDog"],
        languages: ["English", "French"],
        education: [
          { degree: "MS in Computer Science", institution: "MIT", year: "2018" },
          { degree: "BS in Computer Science", institution: "Howard University", year: "2016" }
        ],
        certifications: [
          { name: "AWS Solutions Architect", issuer: "Amazon Web Services", year: "2021" },
          { name: "Certified Kubernetes Administrator", issuer: "CNCF", year: "2022" }
        ],
        linkedIn: "https://linkedin.com/in/marcusjohnson",
        portfolio: "https://github.com/marcusj",
        atsSummary: "Staff software engineer specializing in distributed systems, backend architecture, and cloud infrastructure. Led migration to microservices architecture achieving 99.99% uptime. Strong technical leadership and mentoring capabilities."
      },
      {
        employeeId: "EMP-003",
        fullName: "Amara Okafor",
        profilePhoto: "",
        email: "amara.okafor@company.com",
        phone: "+1 (312) 555-0167",
        title: "VP of People Operations",
        division: "Human Resources",
        employmentStatus: "active",
        workLocation: "Chicago, IL",
        joinDate: "2019-06-01",
        bio: "Amara leads the people operations function with a focus on building inclusive workplace cultures. She has implemented employee engagement programs that increased retention by 35% and has built out the company's DEI initiatives from the ground up.",
        skills: ["People Strategy", "Organizational Design", "DEI", "Talent Acquisition", "Compensation Design", "Employee Relations"],
        interests: ["Mentorship", "Public Speaking", "Yoga", "Travel"],
        tools: ["Workday", "Greenhouse", "Lattice", "Slack", "Google Workspace"],
        languages: ["English", "Igbo", "Yoruba"],
        education: [
          { degree: "MBA", institution: "Kellogg School of Management", year: "2015" },
          { degree: "BA in Psychology", institution: "Spelman College", year: "2012" }
        ],
        certifications: [
          { name: "SHRM-SCP", issuer: "SHRM", year: "2020" },
          { name: "Certified Compensation Professional", issuer: "WorldatWork", year: "2021" }
        ],
        linkedIn: "https://linkedin.com/in/amaraokafor",
        atsSummary: "VP of People Operations with 10+ years in HR leadership. Built DEI programs from scratch, improved retention by 35%, and designed compensation frameworks for 500+ person organizations."
      },
      {
        employeeId: "EMP-004",
        fullName: "Liam Fitzgerald",
        profilePhoto: "",
        email: "liam.fitzgerald@company.com",
        phone: "+1 (617) 555-0134",
        title: "Data Science Lead",
        division: "Engineering",
        employmentStatus: "active",
        workLocation: "Boston, MA",
        joinDate: "2021-09-20",
        bio: "Liam leads the data science team, focusing on machine learning models that power the company's recommendation engine and fraud detection systems. He has published research in NeurIPS and ICML on transformer architectures and their applications in production systems.",
        skills: ["Python", "Machine Learning", "PyTorch", "SQL", "Statistical Modeling", "MLOps"],
        interests: ["Research Papers", "Surfing", "Cooking", "Board Games"],
        tools: ["Jupyter", "VS Code", "MLflow", "Snowflake", "dbt"],
        languages: ["English", "Irish"],
        education: [
          { degree: "PhD in Machine Learning", institution: "Stanford University", year: "2019" },
          { degree: "BS in Mathematics", institution: "Trinity College Dublin", year: "2015" }
        ],
        certifications: [
          { name: "TensorFlow Developer Certificate", issuer: "Google", year: "2021" }
        ],
        linkedIn: "https://linkedin.com/in/liamfitzgerald",
        portfolio: "https://scholar.google.com/liamfitz",
        atsSummary: "Data Science Lead with PhD in ML from Stanford. Published researcher in NeurIPS and ICML. Built production ML systems including recommendation engines and fraud detection serving millions of users."
      },
      {
        employeeId: "EMP-005",
        fullName: "Elena Rodriguez",
        profilePhoto: "",
        email: "elena.rodriguez@company.com",
        phone: "+1 (305) 555-0189",
        title: "Head of Marketing",
        division: "Marketing",
        employmentStatus: "active",
        workLocation: "Miami, FL",
        joinDate: "2020-11-02",
        bio: "Elena oversees the company's brand strategy, content marketing, and demand generation efforts. She has grown the company's organic traffic by 400% and built a content engine that produces thought leadership pieces across multiple channels.",
        skills: ["Brand Strategy", "Content Marketing", "SEO", "Analytics", "Campaign Management", "Social Media"],
        interests: ["Photography", "Salsa Dancing", "Creative Writing", "Wine Tasting"],
        tools: ["HubSpot", "Google Analytics", "Figma", "Canva", "Ahrefs"],
        languages: ["English", "Spanish", "Portuguese"],
        education: [
          { degree: "MBA in Marketing", institution: "Columbia Business School", year: "2017" },
          { degree: "BA in Communications", institution: "University of Miami", year: "2014" }
        ],
        certifications: [
          { name: "Google Analytics Certification", issuer: "Google", year: "2022" },
          { name: "HubSpot Inbound Marketing", issuer: "HubSpot", year: "2021" }
        ],
        linkedIn: "https://linkedin.com/in/elenarodriguez",
        portfolio: "https://elenarodriguez.com",
        atsSummary: "Head of Marketing with expertise in brand strategy, content marketing, and demand generation. Grew organic traffic by 400% and built scalable content operations across multiple channels."
      },
      {
        employeeId: "EMP-006",
        fullName: "Raj Patel",
        profilePhoto: "",
        email: "raj.patel@company.com",
        phone: "+1 (408) 555-0156",
        title: "Senior Frontend Engineer",
        division: "Engineering",
        employmentStatus: "remote",
        workLocation: "Remote - Austin, TX",
        joinDate: "2022-02-14",
        bio: "Raj is a frontend specialist with deep expertise in React ecosystems and performance optimization. He architected the company's design system and component library, which is used across 12 internal applications. He's passionate about web accessibility and has spoken at multiple conferences.",
        skills: ["React", "TypeScript", "Next.js", "CSS Architecture", "Performance", "Web Accessibility"],
        interests: ["Open Source", "Cricket", "Meditation", "Astronomy"],
        tools: ["VS Code", "Storybook", "Chromatic", "GitHub", "Figma"],
        languages: ["English", "Hindi", "Gujarati"],
        education: [
          { degree: "MS in Computer Science", institution: "Georgia Tech", year: "2020" },
          { degree: "BTech in Information Technology", institution: "IIT Bombay", year: "2018" }
        ],
        certifications: [
          { name: "Meta Frontend Developer", issuer: "Meta", year: "2022" }
        ],
        linkedIn: "https://linkedin.com/in/rajpatel",
        portfolio: "https://rajpatel.dev",
        atsSummary: "Senior frontend engineer specializing in React, TypeScript, and design systems. Built component library used across 12 internal applications. Conference speaker on web accessibility and performance optimization."
      },
      {
        employeeId: "EMP-007",
        fullName: "Isabella Moreau",
        profilePhoto: "",
        email: "isabella.moreau@company.com",
        phone: "+1 (646) 555-0123",
        title: "Finance Director",
        division: "Finance",
        employmentStatus: "active",
        workLocation: "New York, NY",
        joinDate: "2020-04-01",
        bio: "Isabella manages the company's financial planning, budgeting, and reporting functions. She has implemented financial models that improved forecasting accuracy by 25% and led the company's Series C financial due diligence process.",
        skills: ["Financial Planning", "FP&A", "Revenue Modeling", "Budgeting", "Compliance", "Investor Relations"],
        interests: ["Wine Collecting", "Theater", "Cycling", "Philosophy"],
        tools: ["Excel", "Tableau", "NetSuite", "Stripe", "QuickBooks"],
        languages: ["English", "French", "Italian"],
        education: [
          { degree: "MBA in Finance", institution: "Wharton School", year: "2016" },
          { degree: "BS in Economics", institution: "Sciences Po Paris", year: "2013" }
        ],
        certifications: [
          { name: "CFA Charterholder", issuer: "CFA Institute", year: "2019" },
          { name: "CPA", issuer: "AICPA", year: "2017" }
        ],
        linkedIn: "https://linkedin.com/in/isabellamoreau",
        atsSummary: "Finance Director with CFA and CPA credentials. Led Series C due diligence, improved forecasting accuracy by 25%. Expert in financial modeling, budgeting, and investor relations."
      },
      {
        employeeId: "EMP-008",
        fullName: "James Nakamura",
        profilePhoto: "",
        email: "james.nakamura@company.com",
        phone: "+1 (206) 555-0178",
        title: "DevOps Lead",
        division: "Engineering",
        employmentStatus: "active",
        workLocation: "Seattle, WA",
        joinDate: "2021-07-12",
        bio: "James leads the DevOps and SRE team, focusing on CI/CD pipelines, infrastructure automation, and observability. He has reduced deployment times from 45 minutes to 3 minutes and implemented comprehensive monitoring that catches 95% of issues before they impact users.",
        skills: ["AWS", "Terraform", "CI/CD", "Docker", "Monitoring", "Linux"],
        interests: ["Home Automation", "Woodworking", "Photography", "Camping"],
        tools: ["Terraform", "GitHub Actions", "Prometheus", "Grafana", "PagerDuty"],
        languages: ["English", "Japanese"],
        education: [
          { degree: "BS in Computer Engineering", institution: "University of Washington", year: "2017" }
        ],
        certifications: [
          { name: "AWS DevOps Engineer Professional", issuer: "Amazon Web Services", year: "2022" },
          { name: "HashiCorp Terraform Associate", issuer: "HashiCorp", year: "2021" }
        ],
        linkedIn: "https://linkedin.com/in/jamesnakamura",
        portfolio: "https://github.com/jnakamura",
        atsSummary: "DevOps Lead specializing in CI/CD, infrastructure automation, and observability. Reduced deployment times by 93% and implemented monitoring catching 95% of issues proactively."
      },
      {
        employeeId: "EMP-009",
        fullName: "Priya Sharma",
        profilePhoto: "",
        email: "priya.sharma@company.com",
        phone: "+1 (512) 555-0145",
        title: "Product Manager",
        division: "Product",
        employmentStatus: "active",
        workLocation: "Austin, TX",
        joinDate: "2022-01-03",
        bio: "Priya manages the core product platform, driving strategy and execution for features used by over 500K monthly active users. She excels at translating complex technical requirements into clear product roadmaps and has a strong track record of shipping products that drive measurable business outcomes.",
        skills: ["Product Strategy", "Roadmapping", "A/B Testing", "Data Analysis", "User Stories", "Stakeholder Management"],
        interests: ["Podcasting", "Rock Climbing", "Reading", "Volunteering"],
        tools: ["Jira", "Amplitude", "Mixpanel", "Notion", "Miro"],
        languages: ["English", "Hindi", "Tamil"],
        education: [
          { degree: "MBA", institution: "Harvard Business School", year: "2019" },
          { degree: "BS in Engineering", institution: "IIT Delhi", year: "2016" }
        ],
        certifications: [
          { name: "Certified Scrum Product Owner", issuer: "Scrum Alliance", year: "2021" }
        ],
        linkedIn: "https://linkedin.com/in/priyasharma",
        atsSummary: "Product Manager driving strategy for platform serving 500K+ MAUs. MBA from Harvard, strong technical background. Expert in A/B testing, data-driven decision making, and cross-functional team leadership."
      },
      {
        employeeId: "EMP-010",
        fullName: "Oliver Bennett",
        profilePhoto: "",
        email: "oliver.bennett@company.com",
        phone: "+1 (720) 555-0112",
        title: "UX Researcher",
        division: "Design",
        employmentStatus: "on-leave",
        workLocation: "Denver, CO",
        joinDate: "2022-05-16",
        bio: "Oliver conducts qualitative and quantitative user research to inform product decisions. He has established the company's research practice, including participant recruitment, research operations, and insight synthesis workflows that have influenced major product pivots.",
        skills: ["User Research", "Usability Testing", "Survey Design", "Qualitative Analysis", "Journey Mapping", "Ethnography"],
        interests: ["Mountain Biking", "Documentary Films", "Birdwatching", "Gardening"],
        tools: ["UserTesting", "Dovetail", "Optimal Workshop", "Figma", "Miro"],
        languages: ["English", "German"],
        education: [
          { degree: "MA in Human-Computer Interaction", institution: "Carnegie Mellon", year: "2020" },
          { degree: "BA in Cognitive Science", institution: "UC Berkeley", year: "2018" }
        ],
        certifications: [
          { name: "UXQB Certified Professional", issuer: "UXQB", year: "2022" }
        ],
        linkedIn: "https://linkedin.com/in/oliverbennett",
        atsSummary: "UX Researcher with expertise in mixed-methods research. Built research practice from ground up. MA from Carnegie Mellon in HCI. Research has influenced major product pivots and feature prioritization."
      },
      {
        employeeId: "EMP-011",
        fullName: "Sarah Kim",
        profilePhoto: "",
        email: "sarah.kim@company.com",
        phone: "+1 (213) 555-0199",
        title: "Legal Counsel",
        division: "Legal",
        employmentStatus: "active",
        workLocation: "Los Angeles, CA",
        joinDate: "2021-11-08",
        bio: "Sarah handles the company's legal affairs including contracts, IP, compliance, and data privacy regulations. She has been instrumental in ensuring GDPR and CCPA compliance and has negotiated enterprise contracts worth over $50M in aggregate value.",
        skills: ["Contract Law", "IP Law", "Data Privacy", "GDPR", "CCPA", "Corporate Governance"],
        interests: ["Art Galleries", "Tennis", "Historical Fiction", "Cooking"],
        tools: ["DocuSign", "Ironclad", "Google Workspace", "Westlaw", "Slack"],
        languages: ["English", "Korean"],
        education: [
          { degree: "JD", institution: "UCLA School of Law", year: "2016" },
          { degree: "BA in Political Science", institution: "UC Berkeley", year: "2013" }
        ],
        certifications: [
          { name: "Certified Information Privacy Professional", issuer: "IAPP", year: "2021" }
        ],
        linkedIn: "https://linkedin.com/in/sarahkim",
        atsSummary: "Legal Counsel specializing in tech contracts, IP, and data privacy. Ensured GDPR/CCPA compliance, negotiated $50M+ in enterprise contracts. JD from UCLA School of Law."
      },
      {
        employeeId: "EMP-012",
        fullName: "Daniel Okonkwo",
        profilePhoto: "",
        email: "daniel.okonkwo@company.com",
        phone: "+1 (404) 555-0187",
        title: "Backend Engineer",
        division: "Engineering",
        employmentStatus: "contract",
        workLocation: "Atlanta, GA",
        joinDate: "2023-03-01",
        bio: "Daniel is a backend engineer specializing in API development and database optimization. He has improved query performance by 60% across critical endpoints and implemented caching strategies that reduced database load significantly.",
        skills: ["Node.js", "Python", "PostgreSQL", "Redis", "REST APIs", "GraphQL"],
        interests: ["Music Production", "Basketball", "Game Development", "Podcasts"],
        tools: ["VS Code", "Postman", "Docker", "Redis", "GitHub"],
        languages: ["English", "Igbo"],
        education: [
          { degree: "BS in Computer Science", institution: "Georgia Tech", year: "2021" }
        ],
        certifications: [
          { name: "MongoDB Developer Associate", issuer: "MongoDB", year: "2023" }
        ],
        linkedIn: "https://linkedin.com/in/danielokonkwo",
        portfolio: "https://github.com/dokonkwo",
        atsSummary: "Backend engineer specializing in API development and database optimization. Improved query performance by 60% and implemented effective caching strategies. Strong skills in Node.js, Python, and PostgreSQL."
      },
      {
        employeeId: "EMP-013",
        fullName: "Maya Lindqvist",
        profilePhoto: "",
        email: "maya.lindqvist@company.com",
        phone: "+1 (503) 555-0165",
        title: "Content Strategist",
        division: "Marketing",
        employmentStatus: "active",
        workLocation: "Portland, OR",
        joinDate: "2022-08-22",
        bio: "Maya develops and executes content strategies that align with brand goals and audience needs. She has built a content framework that increased engagement by 150% and established the company's voice across blog, social media, and email channels.",
        skills: ["Content Strategy", "Copywriting", "SEO", "Editorial Planning", "Brand Voice", "Analytics"],
        interests: ["Creative Writing", "Nordic Noir", "Pottery", "Skiing"],
        tools: ["WordPress", "Ahrefs", "Grammarly", "Notion", "Buffer"],
        languages: ["English", "Swedish", "Norwegian"],
        education: [
          { degree: "MA in Journalism", institution: "Columbia University", year: "2019" },
          { degree: "BA in English Literature", institution: "Uppsala University", year: "2017" }
        ],
        certifications: [
          { name: "Content Marketing Certification", issuer: "HubSpot", year: "2022" }
        ],
        linkedIn: "https://linkedin.com/in/mayalindqvist",
        portfolio: "https://mayawrites.com",
        atsSummary: "Content Strategist with journalism background. Increased engagement by 150% through strategic content framework. Expert in SEO, editorial planning, and multi-channel brand voice development."
      },
      {
        employeeId: "EMP-014",
        fullName: "Carlos Mendez",
        profilePhoto: "",
        email: "carlos.mendez@company.com",
        phone: "+1 (602) 555-0143",
        title: "Sales Director",
        division: "Sales",
        employmentStatus: "active",
        workLocation: "Phoenix, AZ",
        joinDate: "2020-08-15",
        bio: "Carlos leads the enterprise sales team, managing a pipeline of over $20M annually. He has built the sales playbook from scratch and consistently exceeded quarterly targets by 15-25%. He focuses on consultative selling and building long-term client relationships.",
        skills: ["Enterprise Sales", "Pipeline Management", "Negotiation", "CRM", "Sales Strategy", "Account Management"],
        interests: ["Golf", "Cigars", "Travel", "History"],
        tools: ["Salesforce", "Gong", "LinkedIn Sales Navigator", "Zoom", "Slack"],
        languages: ["English", "Spanish"],
        education: [
          { degree: "MBA", institution: "Arizona State University", year: "2017" },
          { degree: "BS in Business Administration", institution: "ITESM Mexico", year: "2014" }
        ],
        certifications: [
          { name: "Certified Sales Professional", issuer: "NASP", year: "2020" }
        ],
        linkedIn: "https://linkedin.com/in/carlosmendez",
        atsSummary: "Sales Director managing $20M+ annual pipeline. Built enterprise sales playbook from scratch. Consistently exceeds quarterly targets by 15-25%. Expert in consultative selling and long-term account management."
      },
      {
        employeeId: "EMP-015",
        fullName: "Aisha Rahman",
        profilePhoto: "",
        email: "aisha.rahman@company.com",
        phone: "+1 (469) 555-0176",
        title: "Security Engineer",
        division: "Engineering",
        employmentStatus: "active",
        workLocation: "Dallas, TX",
        joinDate: "2022-04-11",
        bio: "Aisha focuses on application security, penetration testing, and security architecture. She has established the company's security review process and bug bounty program, which has identified and resolved over 200 vulnerabilities before they reached production.",
        skills: ["Application Security", "Penetration Testing", "Security Architecture", "OWASP", "Incident Response", "Cryptography"],
        interests: ["CTF Competitions", "Rock Climbing", "Science Fiction", "Volunteering"],
        tools: ["Burp Suite", "Splunk", "Snyk", "GitHub Advanced Security", "1Password"],
        languages: ["English", "Bengali", "Arabic"],
        education: [
          { degree: "MS in Cybersecurity", institution: "NYU Tandon", year: "2020" },
          { degree: "BS in Computer Science", institution: "University of Dhaka", year: "2017" }
        ],
        certifications: [
          { name: "OSCP", issuer: "Offensive Security", year: "2021" },
          { name: "CEH", issuer: "EC-Council", year: "2020" }
        ],
        linkedIn: "https://linkedin.com/in/aisharahman",
        atsSummary: "Security Engineer specializing in application security and penetration testing. Established security review process and bug bounty program identifying 200+ vulnerabilities. OSCP certified."
      },
      {
        employeeId: "EMP-016",
        fullName: "Thomas Wright",
        profilePhoto: "",
        email: "thomas.wright@company.com",
        phone: "+1 (704) 555-0154",
        title: "Customer Success Manager",
        division: "Sales",
        employmentStatus: "remote",
        workLocation: "Remote - Charlotte, NC",
        joinDate: "2021-12-06",
        bio: "Thomas manages relationships with the company's top 50 enterprise accounts, ensuring high retention and expansion. He has achieved a 97% retention rate and driven 40% of upsell revenue through strategic account management and proactive customer engagement.",
        skills: ["Customer Success", "Account Management", "Retention Strategy", "Upselling", "Onboarding", "QBR Management"],
        interests: ["Golf", "Grilling", "Home Renovation", "Sports Analytics"],
        tools: ["Gainsight", "Salesforce", "Zoom", "Loom", "Notion"],
        languages: ["English"],
        education: [
          { degree: "BS in Business Management", institution: "UNC Chapel Hill", year: "2018" }
        ],
        certifications: [
          { name: "Certified Customer Success Manager", issuer: "SuccessHACKER", year: "2022" }
        ],
        linkedIn: "https://linkedin.com/in/thomaswright",
        atsSummary: "Customer Success Manager with 97% retention rate across top 50 enterprise accounts. Drove 40% of upsell revenue through strategic account management and proactive engagement."
      },
      {
        employeeId: "EMP-017",
        fullName: "Yuki Tanaka",
        profilePhoto: "",
        email: "yuki.tanaka@company.com",
        phone: "+1 (415) 555-0191",
        title: "Mobile Engineer",
        division: "Engineering",
        employmentStatus: "active",
        workLocation: "San Francisco, CA",
        joinDate: "2022-06-27",
        bio: "Yuki develops and maintains the company's iOS and Android applications using React Native. She has shipped 15 major releases and improved app performance by 40%, resulting in a 4.8-star rating on both app stores.",
        skills: ["React Native", "iOS", "Android", "TypeScript", "Mobile UI", "App Performance"],
        interests: ["Anime", "Piano", "Hiking", "Coffee"],
        tools: ["Xcode", "Android Studio", "VS Code", "Firebase", "Sentry"],
        languages: ["English", "Japanese"],
        education: [
          { degree: "BS in Software Engineering", institution: "University of Tokyo", year: "2020" }
        ],
        certifications: [
          { name: "React Native Certification", issuer: "Udacity", year: "2021" }
        ],
        linkedIn: "https://linkedin.com/in/yukitanaka",
        portfolio: "https://github.com/ytanaka",
        atsSummary: "Mobile engineer specializing in React Native cross-platform development. Shipped 15 major releases, improved app performance by 40%. Achieved 4.8-star app store rating."
      },
      {
        employeeId: "EMP-018",
        fullName: "Rachel Cooper",
        profilePhoto: "",
        email: "rachel.cooper@company.com",
        phone: "+1 (303) 555-0138",
        title: "HR Generalist",
        division: "Human Resources",
        employmentStatus: "active",
        workLocation: "Denver, CO",
        joinDate: "2023-01-09",
        bio: "Rachel supports the full employee lifecycle from onboarding to offboarding. She manages benefits administration, handles employee relations cases, and coordinates company-wide events and wellness programs that have boosted employee satisfaction scores by 20%.",
        skills: ["Onboarding", "Benefits Administration", "Employee Relations", "Event Planning", "HRIS", "Compliance"],
        interests: ["Baking", "Hiking", "Book Club", "Volunteering"],
        tools: ["Workday", "Greenhouse", "Slack", "Google Workspace", "BambooHR"],
        languages: ["English", "Spanish"],
        education: [
          { degree: "BA in Human Resources Management", institution: "University of Colorado", year: "2021" }
        ],
        certifications: [
          { name: "PHR", issuer: "HRCI", year: "2023" }
        ],
        linkedIn: "https://linkedin.com/in/rachelcooper",
        atsSummary: "HR Generalist managing full employee lifecycle. Boosted employee satisfaction by 20% through wellness programs. Skilled in benefits administration, onboarding, and employee relations."
      }
    ];

    employees.forEach((emp) => {
      const id = randomUUID();
      this.employees.set(id, { ...emp, id });
    });
  }
}

export const storage = new MemStorage();
