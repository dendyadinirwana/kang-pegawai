import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { type WorkOutput, type Employee, type Project } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { SearchFilterBar } from "@/components/search-filter-bar";
import { EmptyState } from "@/components/empty-state";
import { EmployeeAvatar } from "@/components/employee-avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import { Plus, Calendar, FileText, Trash2, Edit, ExternalLink } from "lucide-react";

const categoryColors: Record<string, string> = {
  Documentation: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  "Technical Design": "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  Report: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Research: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  Creative: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
  Code: "bg-muted text-muted-foreground",
};

const categoryKeyMap: Record<string, string> = {
  Documentation: "category.documentation",
  "Technical Design": "category.technicalDesign",
  Report: "category.report",
  Research: "category.research",
  Creative: "category.creative",
  Code: "category.code",
  Presentation: "category.presentation",
  Other: "category.other",
};

export default function WorkOutputList() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "id" ? "id-ID" : "en-US";
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data: outputs, isLoading } = useQuery<WorkOutput[]>({ queryKey: ["/api/work-outputs"] });
  const { data: employees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });
  const { data: projects } = useQuery<Project[]>({ queryKey: ["/api/projects"] });
  const { toast } = useToast();

  const empMap = useMemo(() => { const m = new Map<string, Employee>(); employees?.forEach(e => m.set(e.id, e)); return m; }, [employees]);
  const projMap = useMemo(() => { const m = new Map<string, Project>(); projects?.forEach(p => m.set(p.id, p)); return m; }, [projects]);

  const categories = useMemo(() => {
    if (!outputs) return [];
    return [...new Set(outputs.map(o => o.category))].sort();
  }, [outputs]);

  const filtered = useMemo(() => {
    if (!outputs) return [];
    return outputs
      .filter(o => {
        const matchSearch = !search || o.title.toLowerCase().includes(search.toLowerCase()) || o.description.toLowerCase().includes(search.toLowerCase());
        const matchCat = categoryFilter === "all" || o.category === categoryFilter;
        return matchSearch && matchCat;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [outputs, search, categoryFilter]);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/work-outputs/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/work-outputs"] }); toast({ title: t("workOutputs.outputDeleted") }); },
  });

  if (isLoading) {
    return (
      <PageContainer title={t("workOutputs.title")} subtitle={t("workOutputs.subtitle")}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[200px] rounded-md" />)}
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={t("workOutputs.title")}
      subtitle={t("workOutputs.count", { count: outputs?.length || 0 })}
      actions={
        <Link href="/outputs/new">
          <Button size="sm" data-testid="button-add-output"><Plus className="w-4 h-4 mr-1" /> {t("workOutputs.newOutput")}</Button>
        </Link>
      }
    >
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("workOutputs.searchPlaceholder")}
        filters={[
          {
            key: "category",
            label: t("workOutputs.filterCategory"),
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { label: t("workOutputs.allCategories"), value: "all" },
              ...categories.map(c => ({ label: t(categoryKeyMap[c] || c), value: c })),
            ],
          },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState title={t("employees.emptyTitle")} description={t("employees.emptySubtitle")} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((output, i) => {
            const author = empMap.get(output.employeeId);
            const project = output.projectId ? projMap.get(output.projectId) : null;
            return (
              <motion.div
                key={output.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
              >
                <Card className="p-5 h-full flex flex-col" data-testid={`card-output-${output.id}`}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-serif text-sm font-semibold leading-tight" data-testid={`text-output-title-${output.id}`}>{output.title}</h3>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${categoryColors[output.category] || "bg-muted text-muted-foreground"}`}>
                      {t(categoryKeyMap[output.category] || output.category)}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1">{output.description}</p>

                  <div className="space-y-2 mt-auto">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(output.date).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>

                    {project && (
                      <Link href={`/projects/${project.id}`}>
                        <div className="flex items-center gap-1.5 text-xs text-primary hover:underline cursor-pointer" data-testid={`link-project-${project.id}`}>
                          <FileText className="w-3 h-3" />
                          <span>{project.name}</span>
                        </div>
                      </Link>
                    )}

                    {author && (
                      <Link href={`/employees/${author.id}`}>
                        <div className="flex items-center gap-2 pt-1 cursor-pointer" data-testid={`link-author-${author.id}`}>
                          <EmployeeAvatar name={author.fullName} photo={author.profilePhoto} size="xs" />
                          <span className="text-xs text-muted-foreground hover:underline">{author.fullName}</span>
                        </div>
                      </Link>
                    )}

                    {output.attachmentUrl && (
                      <a href={output.attachmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline" data-testid={`link-attachment-${output.id}`}>
                        <ExternalLink className="w-3 h-3" /> {t("actions.attachment")}
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1 mt-3 pt-3 border-t">
                    <Link href={`/outputs/${output.id}/edit`}>
                      <Button variant="ghost" size="sm" className="h-7 text-xs" data-testid={`button-edit-output-${output.id}`}><Edit className="w-3 h-3 mr-1" />{t("actions.edit")}</Button>
                    </Link>
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive" onClick={() => deleteMutation.mutate(output.id)} data-testid={`button-delete-output-${output.id}`}>
                      <Trash2 className="w-3 h-3 mr-1" />{t("actions.delete")}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
