import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { type Employee, type ExportLog } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { SectionHeader } from "@/components/section-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import { Download, FileSpreadsheet, Users, FolderKanban, FileText, Clock, Filter, Hash } from "lucide-react";

const exportTypeKeys: Record<string, string> = {
  "ats-cv": "ATS CV",
  "employees-xlsx": "nav.employees",
  "projects-xlsx": "nav.projects",
  "work-outputs-xlsx": "nav.workOutputs",
};

const exportTypeColors: Record<string, string> = {
  "ats-cv": "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  "employees-xlsx": "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  "projects-xlsx": "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  "work-outputs-xlsx": "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

async function downloadExport(url: string, fallbackName: string, toast: ReturnType<typeof useToast>["toast"], t: (key: string, opts?: Record<string, unknown>) => string) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Export failed");
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = response.headers.get("content-disposition")?.split("filename=")[1]?.replace(/"/g, "") || fallbackName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
    queryClient.invalidateQueries({ queryKey: ["/api/export-logs"] });
    toast({ title: t("exportCenter.exportComplete"), description: `${fallbackName} ${t("exportCenter.downloadSuccess")}` });
  } catch {
    toast({ title: t("exportCenter.exportFailed"), description: "", variant: "destructive" });
  }
}

export default function ExportCenter() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "id" ? "id-ID" : "en-US";
  const [empDivision, setEmpDivision] = useState("all");
  const [empSkill, setEmpSkill] = useState("all");
  const [exporting, setExporting] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: employees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });
  const { data: exportLogs, isLoading: logsLoading } = useQuery<ExportLog[]>({ queryKey: ["/api/export-logs"] });

  const divisions = useMemo(() => {
    if (!employees) return [];
    return [...new Set(employees.map(e => e.division))].sort();
  }, [employees]);

  const allSkills = useMemo(() => {
    if (!employees) return [];
    return [...new Set(employees.flatMap(e => e.skills))].sort();
  }, [employees]);

  const handleExport = async (type: string) => {
    setExporting(type);
    let url = "";
    let fallback = "";

    switch (type) {
      case "employees":
        url = `/api/exports/employees?division=${encodeURIComponent(empDivision)}&skill=${encodeURIComponent(empSkill)}`;
        fallback = "employees.xlsx";
        break;
      case "projects":
        url = "/api/exports/projects";
        fallback = "projects.xlsx";
        break;
      case "work-outputs":
        url = "/api/exports/work-outputs";
        fallback = "work_outputs.xlsx";
        break;
    }

    await downloadExport(url, fallback, toast, t);
    setExporting(null);
  };

  return (
    <PageContainer title={t("exportCenter.title")} subtitle={t("exportCenter.subtitle")}>
      <div className="max-w-4xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0 }}>
            <Card className="p-6 h-full flex flex-col" data-testid="export-card-employees">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-blue-600" />
                <h3 className="font-serif text-sm font-semibold">{t("exportCenter.employeeData")}</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-4 flex-1">{t("exportCenter.employeeDataDesc")}</p>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("exportCenter.filterDivision")}</label>
                  <Select value={empDivision} onValueChange={setEmpDivision}>
                    <SelectTrigger className="h-8 text-xs" data-testid="select-division-filter">
                      <SelectValue placeholder={t("exportCenter.allDivisions")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("exportCenter.allDivisions")}</SelectItem>
                      {divisions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t("exportCenter.filterSkill")}</label>
                  <Select value={empSkill} onValueChange={setEmpSkill}>
                    <SelectTrigger className="h-8 text-xs" data-testid="select-skill-filter">
                      <SelectValue placeholder={t("exportCenter.allSkills")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("exportCenter.allSkills")}</SelectItem>
                      {allSkills.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                size="sm"
                className="w-full"
                onClick={() => handleExport("employees")}
                disabled={exporting === "employees"}
                data-testid="button-export-employees"
              >
                <FileSpreadsheet className="w-4 h-4 mr-1" />
                {exporting === "employees" ? t("actions.exporting") : t("exportCenter.exportEmployees")}
              </Button>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
            <Card className="p-6 h-full flex flex-col" data-testid="export-card-projects">
              <div className="flex items-center gap-2 mb-2">
                <FolderKanban className="w-4 h-4 text-emerald-600" />
                <h3 className="font-serif text-sm font-semibold">{t("exportCenter.projectData")}</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-4 flex-1">{t("exportCenter.projectDataDesc")}</p>
              <Button
                size="sm"
                className="w-full mt-auto"
                onClick={() => handleExport("projects")}
                disabled={exporting === "projects"}
                data-testid="button-export-projects"
              >
                <FileSpreadsheet className="w-4 h-4 mr-1" />
                {exporting === "projects" ? t("actions.exporting") : t("exportCenter.exportProjects")}
              </Button>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.1 }}>
            <Card className="p-6 h-full flex flex-col" data-testid="export-card-outputs">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-amber-600" />
                <h3 className="font-serif text-sm font-semibold">{t("exportCenter.workOutputData")}</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-4 flex-1">{t("exportCenter.workOutputDataDesc")}</p>
              <Button
                size="sm"
                className="w-full mt-auto"
                onClick={() => handleExport("work-outputs")}
                disabled={exporting === "work-outputs"}
                data-testid="button-export-outputs"
              >
                <FileSpreadsheet className="w-4 h-4 mr-1" />
                {exporting === "work-outputs" ? t("actions.exporting") : t("exportCenter.exportWorkOutputs")}
              </Button>
            </Card>
          </motion.div>
        </div>

        <div>
          <SectionHeader title={t("exportCenter.exportHistory")} description="" />

          {logsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 rounded-md" />)}
            </div>
          ) : !exportLogs || exportLogs.length === 0 ? (
            <Card className="p-8">
              <div className="text-center">
                <Download className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">{t("exportCenter.noExports")}</p>
                <p className="text-xs text-muted-foreground mt-1">{t("exportCenter.noExportsDesc")}</p>
              </div>
            </Card>
          ) : (
            <div className="space-y-2">
              {exportLogs.map((log, i) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: i * 0.03 }}
                >
                  <Card className="p-4" data-testid={`log-entry-${log.id}`}>
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium truncate" data-testid={`log-filename-${log.id}`}>{log.fileName}</p>
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${exportTypeColors[log.exportType] || "bg-muted text-muted-foreground"}`}>
                            {exportTypeKeys[log.exportType] === "ATS CV" ? "ATS CV" : t(exportTypeKeys[log.exportType] || log.exportType)}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(log.createdAt).toLocaleString(locale)}</span>
                          <span className="flex items-center gap-1"><Hash className="w-3 h-3" />{t("common.records", { count: log.recordCount })}</span>
                          {log.filtersUsed && Object.keys(log.filtersUsed).length > 0 && (
                            <span className="flex items-center gap-1"><Filter className="w-3 h-3" />{Object.entries(log.filtersUsed).map(([k, v]) => `${k}: ${v}`).join(", ")}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
