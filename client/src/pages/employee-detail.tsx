import { useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useTranslation } from "react-i18next";
import { type Employee, type Experience, type WorkOutput, type Project } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { EmployeeAvatar } from "@/components/employee-avatar";
import { StatusBadge } from "@/components/status-badge";
import { SectionHeader } from "@/components/section-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import {
  ArrowLeft, Edit, Mail, Phone, MapPin, Calendar, Building2,
  ExternalLink, GraduationCap, Award, Wrench, Globe, BookOpen, Briefcase,
  Trash2, FolderKanban, FileText, Trophy, Plus, FileDown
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

const statusColors: Record<string, string> = {
  planning: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  "on-hold": "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export default function EmployeeDetail() {
  const { t, i18n } = useTranslation();
  const params = useParams<{ id: string }>();
  const { toast } = useToast();

  const { data: employee, isLoading, error } = useQuery<Employee>({ queryKey: ["/api/employees", params.id] });
  const { data: allExperiences } = useQuery<Experience[]>({ queryKey: ["/api/experiences"] });
  const { data: allOutputs } = useQuery<WorkOutput[]>({ queryKey: ["/api/work-outputs"] });
  const { data: allProjects } = useQuery<Project[]>({ queryKey: ["/api/projects"] });
  const { data: allEmployees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });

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

  const projMap = useMemo(() => { const m = new Map<string, Project>(); allProjects?.forEach(p => m.set(p.id, p)); return m; }, [allProjects]);

  const deleteExpMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/experiences/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/experiences"] }); toast({ title: t("employeeDetail.experienceDeleted") }); },
  });

  if (isLoading) {
    return (
      <PageContainer title={t("employeeDetail.title")} subtitle={t("common.loading")}>
        <div className="space-y-6">
          <div className="flex items-center gap-6"><Skeleton className="w-20 h-20 rounded-full" /><div className="space-y-2"><Skeleton className="h-6 w-48" /><Skeleton className="h-4 w-32" /></div></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[160px] rounded-md" />)}</div>
        </div>
      </PageContainer>
    );
  }

  if (error || !employee) {
    return (
      <PageContainer title={t("employeeDetail.notFound")} subtitle={t("employeeDetail.notFoundDesc")}>
        <Link href="/employees"><Button variant="outline" data-testid="button-back-to-list"><ArrowLeft className="w-4 h-4 mr-2" />{t("employeeDetail.backToEmployees")}</Button></Link>
      </PageContainer>
    );
  }

  const locale = i18n.language === "id" ? "id-ID" : "en-US";
  const joinDateFormatted = new Date(employee.joinDate).toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" });

  return (
    <PageContainer
      title=""
      actions={
        <div className="flex items-center gap-2">
          <Link href="/employees"><Button variant="ghost" size="sm" data-testid="button-back"><ArrowLeft className="w-4 h-4 mr-1" />{t("actions.back")}</Button></Link>
          <Link href={`/employees/${employee.id}/cv`}><Button variant="outline" size="sm" data-testid="button-view-cv"><FileDown className="w-4 h-4 mr-1" />{t("employeeDetail.atsCv")}</Button></Link>
          <Link href={`/employees/${employee.id}/edit`}><Button size="sm" data-testid="button-edit-employee"><Edit className="w-4 h-4 mr-1" />{t("employeeDetail.editProfile")}</Button></Link>
        </div>
      }
    >
      <div className="max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mb-8">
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
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><Mail className="w-3.5 h-3.5" /><a href={`mailto:${employee.email}`} className="hover:underline" data-testid="link-email">{employee.email}</a></div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="w-3.5 h-3.5" /><span data-testid="text-phone">{employee.phone}</span></div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><Building2 className="w-3.5 h-3.5" /><span data-testid="text-division">{employee.division}</span></div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="w-3.5 h-3.5" /><span data-testid="text-location">{employee.workLocation}</span></div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><Calendar className="w-3.5 h-3.5" /><span data-testid="text-join-date">{t("common.joinedDate", { date: joinDateFormatted })}</span></div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><Briefcase className="w-3.5 h-3.5" /><span data-testid="text-emp-id">{employee.employeeId}</span></div>
              </div>
              {(employee.linkedIn || employee.portfolio) && (
                <div className="mt-3 flex items-center gap-3">
                  {employee.linkedIn && <a href={employee.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:underline" data-testid="link-linkedin"><ExternalLink className="w-3 h-3" /> {t("employeeEdit.linkedIn")}</a>}
                  {employee.portfolio && <a href={employee.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:underline" data-testid="link-portfolio"><ExternalLink className="w-3 h-3" /> {t("employeeEdit.portfolio")}</a>}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="lg:col-span-2">
            <DetailSection title={t("employeeDetail.bio")} icon={BookOpen} index={0}>
              <p className="text-sm leading-relaxed" data-testid="text-bio">{employee.bio}</p>
            </DetailSection>
          </div>

          <div className="lg:col-span-2">
            <DetailSection title={t("employeeDetail.workExperience")} icon={Briefcase} index={1}>
              <div className="mb-4">
                <Link href={`/experiences/new?employeeId=${params.id}`}>
                  <Button variant="outline" size="sm" data-testid="button-add-experience">
                    <Plus className="w-3 h-3 mr-1" /> {t("employeeDetail.addExperience")}
                  </Button>
                </Link>
              </div>
              {experiences.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("employeeDetail.noExperience")}</p>
              )}
              {experiences.length > 0 && (
                <div className="relative">
                  <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-border" />
                  <div className="space-y-6">
                    {experiences.map((exp, i) => (
                      <motion.div
                        key={exp.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                        className="relative pl-7"
                        data-testid={`experience-${exp.id}`}
                      >
                        <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-background border-2 border-primary/40 z-10" />
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium">{exp.role}</p>
                            <p className="text-xs text-muted-foreground">{exp.company}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(exp.startDate).toLocaleDateString(locale, { month: "short", year: "numeric" })}
                              {" — "}
                              {exp.endDate ? new Date(exp.endDate).toLocaleDateString(locale, { month: "short", year: "numeric" }) : t("common.present")}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Link href={`/experiences/${exp.id}/edit`}>
                              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-primary" data-testid={`button-edit-exp-${exp.id}`}>
                                <Edit className="w-3 h-3" />
                              </Button>
                            </Link>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive" onClick={() => deleteExpMutation.mutate(exp.id)} data-testid={`button-delete-exp-${exp.id}`}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{exp.description}</p>
                        {exp.achievements.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {exp.achievements.map((ach, j) => (
                              <div key={j} className="flex items-start gap-2 text-xs" data-testid={`achievement-${exp.id}-${j}`}>
                                <Trophy className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                                <span>{ach}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </DetailSection>
          </div>

          <DetailSection title={t("employeeDetail.skills")} icon={Wrench} index={2}>
            <div className="flex flex-wrap gap-2">
              {employee.skills.map(skill => <Badge key={skill} variant="secondary" data-testid={`badge-skill-${skill.toLowerCase().replace(/\s/g, '-')}`}>{skill}</Badge>)}
            </div>
          </DetailSection>

          <DetailSection title={t("employeeDetail.interests")} icon={Briefcase} index={3}>
            <div className="flex flex-wrap gap-2">
              {employee.interests.map(interest => <Badge key={interest} variant="outline" data-testid={`badge-interest-${interest.toLowerCase().replace(/\s/g, '-')}`}>{interest}</Badge>)}
            </div>
          </DetailSection>

          <DetailSection title={t("employeeDetail.education")} icon={GraduationCap} index={4}>
            <div className="space-y-3">
              {employee.education.map((edu, i) => (
                <div key={i} data-testid={`education-${i}`}><p className="text-sm font-medium">{edu.degree}</p><p className="text-xs text-muted-foreground">{edu.institution} &middot; {edu.year}</p></div>
              ))}
            </div>
          </DetailSection>

          <DetailSection title={t("employeeDetail.certifications")} icon={Award} index={5}>
            <div className="space-y-3">
              {employee.certifications.map((cert, i) => (
                <div key={i} data-testid={`certification-${i}`}><p className="text-sm font-medium">{cert.name}</p><p className="text-xs text-muted-foreground">{cert.issuer} &middot; {cert.year}</p></div>
              ))}
            </div>
          </DetailSection>

          <DetailSection title={t("employeeDetail.tools")} icon={Wrench} index={6}>
            <div className="flex flex-wrap gap-2">
              {employee.tools.map(tool => <Badge key={tool} variant="secondary" data-testid={`badge-tool-${tool.toLowerCase().replace(/\s/g, '-')}`}>{tool}</Badge>)}
            </div>
          </DetailSection>

          <DetailSection title={t("employeeDetail.languages")} icon={Globe} index={7}>
            <div className="flex flex-wrap gap-2">
              {employee.languages.map(lang => <Badge key={lang} variant="outline" data-testid={`badge-lang-${lang.toLowerCase()}`}>{lang}</Badge>)}
            </div>
          </DetailSection>

          {relatedProjects.length > 0 && (
            <div className="lg:col-span-2">
              <DetailSection title={t("employeeDetail.relatedProjects")} icon={FolderKanban} index={8}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {relatedProjects.map(proj => (
                    <Link href={`/projects/${proj.id}`} key={proj.id}>
                      <div className="p-3 rounded-md bg-accent/30 hover:bg-accent/50 transition-colors cursor-pointer" data-testid={`link-project-${proj.id}`}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium">{proj.name}</p>
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[proj.status] || "bg-muted text-muted-foreground"}`}>{proj.status.replace("-", " ")}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{proj.description}</p>
                        {proj.ownerId === params.id && <Badge variant="secondary" className="mt-2 text-[10px]">{t("common.owner")}</Badge>}
                      </div>
                    </Link>
                  ))}
                </div>
              </DetailSection>
            </div>
          )}

          {workOutputs.length > 0 && (
            <div className="lg:col-span-2">
              <DetailSection title={t("employeeDetail.workOutputsSection")} icon={FileText} index={9}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {workOutputs.map(output => {
                    const proj = output.projectId ? projMap.get(output.projectId) : null;
                    return (
                      <div key={output.id} className="p-3 rounded-md bg-accent/30" data-testid={`output-${output.id}`}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium">{output.title}</p>
                          <Badge variant="outline" className="text-[10px] flex-shrink-0">{output.category}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{output.contributionSummary}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span>{new Date(output.date).toLocaleDateString(locale, { month: "short", year: "numeric" })}</span>
                          {proj && (
                            <Link href={`/projects/${proj.id}`}>
                              <span className="text-primary hover:underline cursor-pointer">{proj.name}</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </DetailSection>
            </div>
          )}

          <div className="lg:col-span-2">
            <DetailSection title={t("employeeDetail.atsSummary")} icon={BookOpen} index={10}>
              <p className="text-sm leading-relaxed text-muted-foreground" data-testid="text-ats-summary">{employee.atsSummary}</p>
            </DetailSection>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
