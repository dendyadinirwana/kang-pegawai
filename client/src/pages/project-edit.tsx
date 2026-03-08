import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { useTranslation } from "react-i18next";
import { type Project, type Employee } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import { ArrowLeft, Save, Plus, X, Check } from "lucide-react";

function TagInput({ label, values, onChange, testId, placeholder }: { label: string; values: string[]; onChange: (v: string[]) => void; testId: string; placeholder?: string }) {
  const [input, setInput] = useState("");
  const addTag = () => { const t = input.trim(); if (t && !values.includes(t)) { onChange([...values, t]); setInput(""); } };
  return (
    <div>
      <Label className="text-sm">{label}</Label>
      <div className="flex flex-wrap gap-1.5 mt-1.5 mb-2">
        {values.map(tag => (
          <Badge key={tag} variant="secondary" className="gap-1" data-testid={`${testId}-tag-${tag}`}>
            {tag}
            <button type="button" onClick={() => onChange(values.filter(v => v !== tag))} className="ml-0.5 hover:text-destructive" data-testid={`${testId}-remove-${tag}`}><X className="w-3 h-3" /></button>
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} placeholder={placeholder || `Add ${label.toLowerCase()}...`} className="flex-1" data-testid={`${testId}-input`} />
        <Button type="button" variant="outline" size="sm" onClick={addTag} data-testid={`${testId}-add`}><Plus className="w-3 h-3" /></Button>
      </div>
    </div>
  );
}

export default function ProjectEdit() {
  const { t } = useTranslation();
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isNew = params.id === "new" || !params.id;

  const { data: project, isLoading: projLoading } = useQuery<Project>({ queryKey: ["/api/projects", params.id], enabled: !isNew });
  const { data: employees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });

  const [form, setForm] = useState<Partial<Project>>({});
  const [initialized, setInitialized] = useState(false);

  if (project && !initialized) { setForm({ ...project }); setInitialized(true); }
  if (isNew && !initialized) {
    setForm({ name: "", description: "", startDate: new Date().toISOString().split("T")[0], status: "planning", ownerId: "", memberIds: [], deliverables: [], tools: [] });
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: async (data: Partial<Project>) => {
      if (isNew) await apiRequest("POST", "/api/projects", data);
      else await apiRequest("PATCH", `/api/projects/${params.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: isNew ? t("projectEdit.projectCreated") : t("projectEdit.projectUpdated") });
      setLocation(isNew ? "/projects" : `/projects/${params.id}`);
    },
    onError: (e: Error) => { toast({ title: t("projectEdit.error"), description: e.message, variant: "destructive" }); },
  });

  const updateField = (field: string, value: unknown) => { setForm(prev => ({ ...prev, [field]: value })); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { id, ...data } = form as Project;
    mutation.mutate(data);
  };

  const toggleMember = (empId: string) => {
    const current = form.memberIds || [];
    if (current.includes(empId)) updateField("memberIds", current.filter(id => id !== empId));
    else updateField("memberIds", [...current, empId]);
  };

  if (!isNew && projLoading) {
    return (
      <PageContainer title={t("projectEdit.editTitle")} subtitle={t("common.loading")}>
        <div className="max-w-3xl space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={isNew ? t("projectEdit.newTitle") : t("projectEdit.editTitle")}
      subtitle={isNew ? t("projectEdit.newSubtitle") : t("projectEdit.editSubtitle", { name: form.name || "" })}
      actions={
        <Link href={isNew ? "/projects" : `/projects/${params.id}`}>
          <Button variant="ghost" size="sm" data-testid="button-cancel"><ArrowLeft className="w-4 h-4 mr-1" />{t("actions.cancel")}</Button>
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("projectEdit.projectDetails")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label>{t("projectEdit.projectName")}</Label>
                <Input value={form.name || ""} onChange={e => updateField("name", e.target.value)} data-testid="input-name" />
              </div>
              <div className="sm:col-span-2">
                <Label>{t("projectEdit.description")}</Label>
                <Textarea value={form.description || ""} onChange={e => updateField("description", e.target.value)} rows={3} data-testid="input-description" />
              </div>
              <div>
                <Label>{t("projectEdit.startDate")}</Label>
                <Input type="date" value={form.startDate || ""} onChange={e => updateField("startDate", e.target.value)} data-testid="input-startDate" />
              </div>
              <div>
                <Label>{t("projectEdit.endDate")}</Label>
                <Input type="date" value={form.endDate || ""} onChange={e => updateField("endDate", e.target.value)} data-testid="input-endDate" />
              </div>
              <div>
                <Label>{t("projectEdit.statusField")}</Label>
                <Select value={form.status || "planning"} onValueChange={v => updateField("status", v)}>
                  <SelectTrigger data-testid="select-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planning">{t("status.planning")}</SelectItem>
                    <SelectItem value="active">{t("status.active")}</SelectItem>
                    <SelectItem value="on-hold">{t("status.onHold")}</SelectItem>
                    <SelectItem value="completed">{t("status.completed")}</SelectItem>
                    <SelectItem value="cancelled">{t("status.cancelled")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("projectEdit.owner")}</Label>
                <Select value={form.ownerId || ""} onValueChange={v => updateField("ownerId", v)}>
                  <SelectTrigger data-testid="select-owner"><SelectValue placeholder={t("projectEdit.selectOwner")} /></SelectTrigger>
                  <SelectContent>
                    {employees?.map(e => (
                      <SelectItem key={e.id} value={e.id}>{e.fullName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("projectEdit.teamMembers")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-auto">
              {employees?.map(emp => {
                const selected = (form.memberIds || []).includes(emp.id);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => toggleMember(emp.id)}
                    className={`flex items-center gap-2 p-2 rounded-md text-left text-sm transition-colors ${selected ? "bg-primary/10 border border-primary/30" : "hover:bg-accent/50 border border-transparent"}`}
                    data-testid={`toggle-member-${emp.id}`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />}
                    <span className={selected ? "font-medium" : "text-muted-foreground"}>{emp.fullName}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{emp.division}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("projectEdit.deliverablesAndTools")}</h3>
            <TagInput label={t("projectEdit.deliverables")} values={form.deliverables || []} onChange={v => updateField("deliverables", v)} testId="deliverables" placeholder={t("projectEdit.addDeliverables")} />
            <TagInput label={t("projectEdit.tools")} values={form.tools || []} onChange={v => updateField("tools", v)} testId="tools" placeholder={t("projectEdit.addTools")} />
          </Card>
        </motion.div>

        <div className="flex items-center justify-end gap-3 pb-4">
          <Link href={isNew ? "/projects" : `/projects/${params.id}`}>
            <Button type="button" variant="outline" data-testid="button-cancel-bottom">{t("actions.cancel")}</Button>
          </Link>
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save">
            <Save className="w-4 h-4 mr-1" />
            {mutation.isPending ? t("actions.saving") : isNew ? t("projectEdit.createProject") : t("projectEdit.saveChanges")}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
