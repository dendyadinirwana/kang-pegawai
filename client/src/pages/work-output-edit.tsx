import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { useTranslation } from "react-i18next";
import { type WorkOutput, type Employee, type Project } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import { ArrowLeft, Save } from "lucide-react";

const CATEGORIES = ["Documentation", "Technical Design", "Report", "Research", "Creative", "Code", "Presentation", "Other"];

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

export default function WorkOutputEdit() {
  const { t } = useTranslation();
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isNew = params.id === "new" || !params.id;

  const { data: output, isLoading } = useQuery<WorkOutput>({ queryKey: ["/api/work-outputs", params.id], enabled: !isNew });
  const { data: employees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });
  const { data: projects } = useQuery<Project[]>({ queryKey: ["/api/projects"] });

  const [form, setForm] = useState<Partial<WorkOutput>>({});
  const [initialized, setInitialized] = useState(false);

  if (output && !initialized) { setForm({ ...output }); setInitialized(true); }
  if (isNew && !initialized) {
    setForm({ title: "", category: "Documentation", description: "", date: new Date().toISOString().split("T")[0], employeeId: "", projectId: "", attachmentUrl: "", contributionSummary: "" });
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: async (data: Partial<WorkOutput>) => {
      const cleaned = { ...data };
      if (!cleaned.projectId) delete cleaned.projectId;
      if (!cleaned.attachmentUrl) delete cleaned.attachmentUrl;
      if (isNew) await apiRequest("POST", "/api/work-outputs", cleaned);
      else await apiRequest("PATCH", `/api/work-outputs/${params.id}`, cleaned);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-outputs"] });
      toast({ title: isNew ? t("workOutputEdit.outputCreated") : t("workOutputEdit.outputUpdated") });
      setLocation("/outputs");
    },
    onError: (e: Error) => { toast({ title: t("employeeEdit.error"), description: e.message, variant: "destructive" }); },
  });

  const updateField = (field: string, value: unknown) => { setForm(prev => ({ ...prev, [field]: value })); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { id, ...data } = form as WorkOutput;
    mutation.mutate(data);
  };

  if (!isNew && isLoading) {
    return (
      <PageContainer title={t("workOutputEdit.editTitle")} subtitle={t("common.loading")}>
        <div className="max-w-3xl space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={isNew ? t("workOutputEdit.newTitle") : t("workOutputEdit.editTitle")}
      subtitle={isNew ? t("workOutputEdit.newSubtitle") : t("workOutputEdit.editSubtitle", { title: form.title || "" })}
      actions={
        <Link href="/outputs"><Button variant="ghost" size="sm" data-testid="button-cancel"><ArrowLeft className="w-4 h-4 mr-1" />{t("actions.cancel")}</Button></Link>
      }
    >
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("workOutputEdit.newTitle")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label>{t("workOutputEdit.titleField")}</Label>
                <Input value={form.title || ""} onChange={e => updateField("title", e.target.value)} data-testid="input-title" />
              </div>
              <div>
                <Label>{t("workOutputEdit.category")}</Label>
                <Select value={form.category || "Documentation"} onValueChange={v => updateField("category", v)}>
                  <SelectTrigger data-testid="select-category"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{t(categoryKeyMap[c] || c)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("workOutputEdit.date")}</Label>
                <Input type="date" value={form.date || ""} onChange={e => updateField("date", e.target.value)} data-testid="input-date" />
              </div>
              <div>
                <Label>{t("workOutputEdit.author")}</Label>
                <Select value={form.employeeId || ""} onValueChange={v => updateField("employeeId", v)}>
                  <SelectTrigger data-testid="select-employee"><SelectValue placeholder={t("workOutputEdit.selectAuthor")} /></SelectTrigger>
                  <SelectContent>
                    {employees?.map(e => <SelectItem key={e.id} value={e.id}>{e.fullName}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("workOutputEdit.relatedProject")}</Label>
                <Select value={form.projectId || "none"} onValueChange={v => updateField("projectId", v === "none" ? "" : v)}>
                  <SelectTrigger data-testid="select-project"><SelectValue placeholder={t("workOutputEdit.selectProject")} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("workOutputEdit.selectProject")}</SelectItem>
                    {projects?.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label>{t("workOutputEdit.description")}</Label>
                <Textarea value={form.description || ""} onChange={e => updateField("description", e.target.value)} rows={3} data-testid="input-description" />
              </div>
              <div className="sm:col-span-2">
                <Label>{t("workOutputEdit.contributionSummary")}</Label>
                <Textarea value={form.contributionSummary || ""} onChange={e => updateField("contributionSummary", e.target.value)} rows={2} data-testid="input-contribution" />
              </div>
              <div className="sm:col-span-2">
                <Label>{t("workOutputEdit.attachmentUrl")}</Label>
                <Input value={form.attachmentUrl || ""} onChange={e => updateField("attachmentUrl", e.target.value)} placeholder="https://..." data-testid="input-attachment" />
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="flex items-center justify-end gap-3 pb-4">
          <Link href="/outputs"><Button type="button" variant="outline" data-testid="button-cancel-bottom">{t("actions.cancel")}</Button></Link>
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save">
            <Save className="w-4 h-4 mr-1" />
            {mutation.isPending ? t("actions.saving") : isNew ? t("workOutputEdit.createOutput") : t("workOutputEdit.saveChanges")}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
