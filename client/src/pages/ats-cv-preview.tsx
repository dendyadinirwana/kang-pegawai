import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useTranslation } from "react-i18next";
import { type Employee, type Experience, type WorkOutput, type Project } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import { ArrowLeft, Download, Mail, Phone, MapPin, Briefcase } from "lucide-react";

export default function AtsCvPreview() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "id" ? "id-ID" : "en-US";
  const params = useParams<{ id: string }>();
  const { toast } = useToast();

  const { data: employee, isLoading } = useQuery<Employee>({ queryKey: ["/api/employees", params.id] });
  const { data: allExperiences } = useQuery<Experience[]>({ queryKey: ["/api/experiences"] });
  const { data: allOutputs } = useQuery<WorkOutput[]>({ queryKey: ["/api/work-outputs"] });
  const { data: allProjects } = useQuery<Project[]>({ queryKey: ["/api/projects"] });

  const experiences = useMemo(() => {
    if (!allExperiences) return [];
    return allExperiences.filter(e => e.employeeId === params.id).sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  }, [allExperiences, params.id]);

  const workOutputs = useMemo(() => {
    if (!allOutputs) return [];
    return allOutputs.filter(o => o.employeeId === params.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [allOutputs, params.id]);

  const relatedProjects = useMemo(() => {
    if (!allProjects) return [];
    return allProjects.filter(p => p.memberIds.includes(params.id!) || p.ownerId === params.id);
  }, [allProjects, params.id]);

  const handleExportXlsx = async () => {
    try {
      const response = await fetch(`/api/exports/ats-cv/${params.id}`);
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = response.headers.get("content-disposition")?.split("filename=")[1]?.replace(/"/g, "") || `ats_cv_${params.id}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      queryClient.invalidateQueries({ queryKey: ["/api/export-logs"] });
      toast({ title: t("atsCv.exported"), description: t("atsCv.exportedDesc") });
    } catch {
      toast({ title: t("atsCv.exportFailed"), description: t("atsCv.exportFailedDesc"), variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <PageContainer title={t("atsCv.title")} subtitle={t("common.loading")}>
        <div className="max-w-3xl space-y-6">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
          <Skeleton className="h-[400px]" />
        </div>
      </PageContainer>
    );
  }

  if (!employee) {
    return (
      <PageContainer title={t("atsCv.notFound")} subtitle="">
        <Link href="/employees"><Button variant="outline" data-testid="button-back"><ArrowLeft className="w-4 h-4 mr-2" />{t("atsCv.backToEmployees")}</Button></Link>
      </PageContainer>
    );
  }

  const formatDate = (d: string) => new Date(d).toLocaleDateString(locale, { month: "short", year: "numeric" });

  return (
    <PageContainer
      title=""
      actions={
        <div className="flex items-center gap-2">
          <Link href={`/employees/${employee.id}`}><Button variant="ghost" size="sm" data-testid="button-back"><ArrowLeft className="w-4 h-4 mr-1" />{t("atsCv.backToProfile")}</Button></Link>
          <Button size="sm" onClick={handleExportXlsx} data-testid="button-export-cv">
            <Download className="w-4 h-4 mr-1" />{t("atsCv.exportAtsCv")}
          </Button>
        </div>
      }
    >
      <div className="max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <div className="bg-card border border-border rounded-lg shadow-sm" data-testid="cv-preview-container">
            <div className="p-8 border-b border-border">
              <h1 className="font-serif text-3xl font-bold tracking-tight mb-1" data-testid="cv-name">{employee.fullName}</h1>
              <p className="text-lg text-muted-foreground mb-4" data-testid="cv-title">{employee.title}</p>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{employee.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{employee.phone}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{employee.workLocation}</span>
              </div>
            </div>

            <div className="p-8 space-y-8">
              <section data-testid="cv-section-summary">
                <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.professionalSummary")}</h2>
                <p className="text-sm leading-relaxed">{employee.atsSummary}</p>
              </section>

              {experiences.length > 0 && (
                <section data-testid="cv-section-experience">
                  <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.workExperience")}</h2>
                  <div className="space-y-5">
                    {experiences.map(exp => (
                      <div key={exp.id} data-testid={`cv-experience-${exp.id}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">{exp.role}</p>
                            <p className="text-sm text-muted-foreground">{exp.company}</p>
                          </div>
                          <p className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDate(exp.startDate)} — {exp.endDate ? formatDate(exp.endDate) : t("common.present")}
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1.5">{exp.description}</p>
                        {exp.achievements.length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {exp.achievements.map((ach, i) => (
                              <li key={i} className="text-sm pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-muted-foreground">{ach}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section data-testid="cv-section-skills">
                <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.skills")}</h2>
                <p className="text-sm">{employee.skills.join("  |  ")}</p>
              </section>

              <section data-testid="cv-section-education">
                <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.education")}</h2>
                <div className="space-y-2">
                  {employee.education.map((edu, i) => (
                    <div key={i} className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{edu.degree}</p>
                        <p className="text-sm text-muted-foreground">{edu.institution}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">{edu.year}</p>
                    </div>
                  ))}
                </div>
              </section>

              {employee.certifications.length > 0 && (
                <section data-testid="cv-section-certifications">
                  <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.certifications")}</h2>
                  <div className="space-y-2">
                    {employee.certifications.map((cert, i) => (
                      <div key={i} className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">{cert.name}</p>
                          <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{cert.year}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {relatedProjects.length > 0 && (
                <section data-testid="cv-section-projects">
                  <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.projects")}</h2>
                  <div className="space-y-3">
                    {relatedProjects.map(proj => (
                      <div key={proj.id}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium">{proj.name}{proj.ownerId === employee.id ? ` ${t("common.lead")}` : ""}</p>
                          <p className="text-xs text-muted-foreground">{proj.status}</p>
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {workOutputs.length > 0 && (
                <section data-testid="cv-section-outputs">
                  <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.achievements")}</h2>
                  <div className="space-y-2">
                    {workOutputs.map(output => (
                      <div key={output.id} className="flex items-start gap-2">
                        <Briefcase className="w-3 h-3 mt-1.5 text-muted-foreground flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium">{output.title} <span className="text-muted-foreground font-normal">({output.category})</span></p>
                          <p className="text-sm text-muted-foreground">{output.contributionSummary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section data-testid="cv-section-tools">
                <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.tools")}</h2>
                <p className="text-sm">{employee.tools.join("  |  ")}</p>
              </section>

              <section data-testid="cv-section-languages">
                <h2 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b">{t("atsCv.languages")}</h2>
                <p className="text-sm">{employee.languages.join("  |  ")}</p>
              </section>
            </div>
          </div>
        </motion.div>
      </div>
    </PageContainer>
  );
}
