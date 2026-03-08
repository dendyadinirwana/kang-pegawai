import { useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { type Project, type Employee, type WorkOutput } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { SectionHeader } from "@/components/section-header";
import { EmployeeAvatar } from "@/components/employee-avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import {
  ArrowLeft, Edit, Trash2, Calendar, Users, Wrench,
  CheckCircle2, FileText, ExternalLink
} from "lucide-react";

const statusColors: Record<string, string> = {
  planning: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  "on-hold": "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const statusKeyMap: Record<string, string> = {
  planning: "status.planning",
  active: "status.active",
  "on-hold": "status.onHold",
  completed: "status.completed",
  cancelled: "status.cancelled",
};

export default function ProjectDetail() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "id" ? "id-ID" : "en-US";
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: project, isLoading } = useQuery<Project>({ queryKey: ["/api/projects", params.id] });
  const { data: employees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });
  const { data: allOutputs } = useQuery<WorkOutput[]>({ queryKey: ["/api/work-outputs"] });

  const empMap = useMemo(() => {
    const m = new Map<string, Employee>();
    employees?.forEach(e => m.set(e.id, e));
    return m;
  }, [employees]);

  const projectOutputs = useMemo(() => {
    if (!allOutputs || !project) return [];
    return allOutputs.filter(o => o.projectId === project.id);
  }, [allOutputs, project]);

  const deleteMutation = useMutation({
    mutationFn: async () => { await apiRequest("DELETE", `/api/projects/${params.id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: t("projectDetail.projectDeleted") });
      setLocation("/projects");
    },
  });

  if (isLoading) {
    return (
      <PageContainer title={t("projectDetail.title")} subtitle={t("common.loading")}>
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-40 rounded-md" />
          <Skeleton className="h-40 rounded-md" />
        </div>
      </PageContainer>
    );
  }

  if (!project) {
    return (
      <PageContainer title={t("projectDetail.notFound")} subtitle={t("projectDetail.notFoundDesc")}>
        <Link href="/projects"><Button variant="outline" data-testid="button-back-projects"><ArrowLeft className="w-4 h-4 mr-2" />{t("projectDetail.backToProjects")}</Button></Link>
      </PageContainer>
    );
  }

  const owner = empMap.get(project.ownerId);
  const members = project.memberIds.map(id => empMap.get(id)).filter(Boolean) as Employee[];

  return (
    <PageContainer
      title=""
      actions={
        <div className="flex items-center gap-2">
          <Link href="/projects"><Button variant="ghost" size="sm" data-testid="button-back"><ArrowLeft className="w-4 h-4 mr-1" />{t("actions.back")}</Button></Link>
          <Link href={`/projects/${project.id}/edit`}><Button size="sm" data-testid="button-edit-project"><Edit className="w-4 h-4 mr-1" />{t("actions.edit")}</Button></Link>
          <Button size="sm" variant="destructive" onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending} data-testid="button-delete-project">
            <Trash2 className="w-4 h-4 mr-1" />{deleteMutation.isPending ? t("actions.deleting") : t("actions.delete")}
          </Button>
        </div>
      }
    >
      <div className="max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mb-6">
          <div className="flex items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="font-serif text-2xl font-semibold tracking-tight" data-testid="text-project-name">{project.name}</h1>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[project.status] || "bg-muted text-muted-foreground"}`} data-testid="badge-project-status">
                  {t(statusKeyMap[project.status] || project.status)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-project-desc">{project.description}</p>
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(project.startDate).toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" })}</span>
                  {project.endDate && <span> — {new Date(project.endDate).toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" })}</span>}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-serif text-sm font-semibold">{t("projectDetail.teamMembers")}</h3>
              </div>
              <div className="space-y-3">
                {members.map(member => (
                  <Link href={`/employees/${member.id}`} key={member.id}>
                    <div className="flex items-center gap-3 p-2 rounded-md hover:bg-accent/50 transition-colors cursor-pointer" data-testid={`link-member-${member.id}`}>
                      <EmployeeAvatar name={member.fullName} photo={member.profilePhoto} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{member.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate">{member.title}</p>
                      </div>
                      {member.id === project.ownerId && (
                        <Badge variant="secondary" className="ml-auto text-[10px]">{t("common.owner")}</Badge>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-serif text-sm font-semibold">{t("projectDetail.deliverables")}</h3>
              </div>
              <div className="space-y-2">
                {project.deliverables.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm" data-testid={`text-deliverable-${i}`}>
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/40 flex-shrink-0" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.15 }}>
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Wrench className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-serif text-sm font-semibold">{t("projectDetail.toolsTech")}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.tools.map(tool => (
                  <Badge key={tool} variant="secondary" data-testid={`badge-tool-${tool}`}>{tool}</Badge>
                ))}
              </div>
            </Card>
          </motion.div>

          {projectOutputs.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
              <Card className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <h3 className="font-serif text-sm font-semibold">{t("projectDetail.workOutputs")}</h3>
                </div>
                <div className="space-y-3">
                  {projectOutputs.map(output => {
                    const author = empMap.get(output.employeeId);
                    return (
                      <div key={output.id} className="p-3 rounded-md bg-accent/30" data-testid={`output-${output.id}`}>
                        <p className="text-sm font-medium">{output.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <Badge variant="outline" className="text-[10px]">{output.category}</Badge>
                          {author && <span>{author.fullName}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
