import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { type Employee } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { EmployeeAvatar } from "@/components/employee-avatar";
import { StatusBadge } from "@/components/status-badge";
import { SectionHeader } from "@/components/section-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import {
  ArrowLeft, Edit, Mail, Phone, MapPin, Calendar, Building2,
  ExternalLink, GraduationCap, Award, Wrench, Globe, BookOpen, Briefcase
} from "lucide-react";

function DetailSection({ title, icon: Icon, children, index = 0 }: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 + index * 0.04 }}
    >
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Icon className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-serif text-sm font-semibold">{title}</h3>
        </div>
        {children}
      </Card>
    </motion.div>
  );
}

export default function EmployeeDetail() {
  const params = useParams<{ id: string }>();

  const { data: employee, isLoading, error } = useQuery<Employee>({
    queryKey: ["/api/employees", params.id],
  });

  if (isLoading) {
    return (
      <PageContainer title="Employee Profile" subtitle="Loading...">
        <div className="space-y-6">
          <div className="flex items-center gap-6">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-[160px] rounded-md" />
            ))}
          </div>
        </div>
      </PageContainer>
    );
  }

  if (error || !employee) {
    return (
      <PageContainer title="Employee Not Found" subtitle="The requested employee could not be found.">
        <Link href="/employees">
          <Button variant="outline" data-testid="button-back-to-list">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Employees
          </Button>
        </Link>
      </PageContainer>
    );
  }

  const joinDateFormatted = new Date(employee.joinDate).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <PageContainer
      title=""
      actions={
        <div className="flex items-center gap-2">
          <Link href="/employees">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          </Link>
          <Link href={`/employees/${employee.id}/edit`}>
            <Button size="sm" data-testid="button-edit-employee">
              <Edit className="w-4 h-4 mr-1" />
              Edit Profile
            </Button>
          </Link>
        </div>
      }
    >
      <div className="max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-start gap-6">
            <EmployeeAvatar name={employee.fullName} photo={employee.profilePhoto} size="xl" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start gap-3 flex-wrap">
                <div>
                  <h1 className="font-serif text-2xl font-semibold tracking-tight" data-testid="text-employee-name">{employee.fullName}</h1>
                  <p className="text-muted-foreground" data-testid="text-employee-title">{employee.title}</p>
                </div>
                <StatusBadge status={employee.employmentStatus} />
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="w-3.5 h-3.5" />
                  <a href={`mailto:${employee.email}`} className="hover:underline" data-testid="link-email">{employee.email}</a>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="w-3.5 h-3.5" />
                  <span data-testid="text-phone">{employee.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="w-3.5 h-3.5" />
                  <span data-testid="text-division">{employee.division}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  <span data-testid="text-location">{employee.workLocation}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5" />
                  <span data-testid="text-join-date">Joined {joinDateFormatted}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span data-testid="text-emp-id">{employee.employeeId}</span>
                </div>
              </div>

              {(employee.linkedIn || employee.portfolio) && (
                <div className="mt-3 flex items-center gap-3">
                  {employee.linkedIn && (
                    <a href={employee.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:underline" data-testid="link-linkedin">
                      <ExternalLink className="w-3 h-3" /> LinkedIn
                    </a>
                  )}
                  {employee.portfolio && (
                    <a href={employee.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:underline" data-testid="link-portfolio">
                      <ExternalLink className="w-3 h-3" /> Portfolio
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="lg:col-span-2">
            <DetailSection title="Bio" icon={BookOpen} index={0}>
              <p className="text-sm leading-relaxed" data-testid="text-bio">{employee.bio}</p>
            </DetailSection>
          </div>

          <DetailSection title="Skills" icon={Wrench} index={1}>
            <div className="flex flex-wrap gap-2">
              {employee.skills.map((skill) => (
                <Badge key={skill} variant="secondary" data-testid={`badge-skill-${skill.toLowerCase().replace(/\s/g, '-')}`}>
                  {skill}
                </Badge>
              ))}
            </div>
          </DetailSection>

          <DetailSection title="Interests" icon={Briefcase} index={2}>
            <div className="flex flex-wrap gap-2">
              {employee.interests.map((interest) => (
                <Badge key={interest} variant="outline" data-testid={`badge-interest-${interest.toLowerCase().replace(/\s/g, '-')}`}>
                  {interest}
                </Badge>
              ))}
            </div>
          </DetailSection>

          <DetailSection title="Education" icon={GraduationCap} index={3}>
            <div className="space-y-3">
              {employee.education.map((edu, i) => (
                <div key={i} data-testid={`education-${i}`}>
                  <p className="text-sm font-medium">{edu.degree}</p>
                  <p className="text-xs text-muted-foreground">{edu.institution} &middot; {edu.year}</p>
                </div>
              ))}
            </div>
          </DetailSection>

          <DetailSection title="Certifications" icon={Award} index={4}>
            <div className="space-y-3">
              {employee.certifications.map((cert, i) => (
                <div key={i} data-testid={`certification-${i}`}>
                  <p className="text-sm font-medium">{cert.name}</p>
                  <p className="text-xs text-muted-foreground">{cert.issuer} &middot; {cert.year}</p>
                </div>
              ))}
            </div>
          </DetailSection>

          <DetailSection title="Tools & Software" icon={Wrench} index={5}>
            <div className="flex flex-wrap gap-2">
              {employee.tools.map((tool) => (
                <Badge key={tool} variant="secondary" data-testid={`badge-tool-${tool.toLowerCase().replace(/\s/g, '-')}`}>
                  {tool}
                </Badge>
              ))}
            </div>
          </DetailSection>

          <DetailSection title="Languages" icon={Globe} index={6}>
            <div className="flex flex-wrap gap-2">
              {employee.languages.map((lang) => (
                <Badge key={lang} variant="outline" data-testid={`badge-lang-${lang.toLowerCase()}`}>
                  {lang}
                </Badge>
              ))}
            </div>
          </DetailSection>

          <div className="lg:col-span-2">
            <DetailSection title="ATS CV Summary" icon={BookOpen} index={7}>
              <p className="text-sm leading-relaxed text-muted-foreground" data-testid="text-ats-summary">{employee.atsSummary}</p>
            </DetailSection>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
