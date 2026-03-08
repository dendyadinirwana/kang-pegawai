import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { type Experience, type Employee } from "@shared/schema";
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
import { ArrowLeft, Save, Plus, X } from "lucide-react";

export default function ExperienceEdit() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isNew = params.id === "new" || !params.id;

  const searchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const presetEmployeeId = searchParams.get("employeeId") || "";

  const { data: experience, isLoading } = useQuery<Experience>({ queryKey: ["/api/experiences", params.id], enabled: !isNew });
  const { data: employees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });

  const [form, setForm] = useState<Partial<Experience>>({});
  const [initialized, setInitialized] = useState(false);
  const [achInput, setAchInput] = useState("");

  if (experience && !initialized) { setForm({ ...experience }); setInitialized(true); }
  if (isNew && !initialized) {
    setForm({ employeeId: presetEmployeeId, company: "", role: "", startDate: "", endDate: "", description: "", achievements: [] });
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: async (data: Partial<Experience>) => {
      const cleaned = { ...data };
      if (!cleaned.endDate) delete cleaned.endDate;
      if (isNew) await apiRequest("POST", "/api/experiences", cleaned);
      else await apiRequest("PATCH", `/api/experiences/${params.id}`, cleaned);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiences"] });
      toast({ title: isNew ? "Experience added" : "Experience updated" });
      const empId = form.employeeId;
      if (empId) setLocation(`/employees/${empId}`);
      else setLocation("/employees");
    },
    onError: (e: Error) => { toast({ title: "Error", description: e.message, variant: "destructive" }); },
  });

  const updateField = (field: string, value: unknown) => { setForm(prev => ({ ...prev, [field]: value })); };

  const addAchievement = () => {
    const t = achInput.trim();
    if (t && !(form.achievements || []).includes(t)) {
      updateField("achievements", [...(form.achievements || []), t]);
      setAchInput("");
    }
  };

  const removeAchievement = (ach: string) => {
    updateField("achievements", (form.achievements || []).filter(a => a !== ach));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { id, ...data } = form as Experience;
    mutation.mutate(data);
  };

  if (!isNew && isLoading) {
    return (
      <PageContainer title="Edit Experience" subtitle="Loading...">
        <div className="max-w-3xl space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>
      </PageContainer>
    );
  }

  const backUrl = form.employeeId ? `/employees/${form.employeeId}` : "/employees";

  return (
    <PageContainer
      title={isNew ? "Add Experience" : "Edit Experience"}
      subtitle={isNew ? "Add a work experience entry" : `Editing at ${form.company || ""}`}
      actions={
        <Link href={backUrl}><Button variant="ghost" size="sm" data-testid="button-cancel"><ArrowLeft className="w-4 h-4 mr-1" />Cancel</Button></Link>
      }
    >
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Experience Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Employee</Label>
                <Select value={form.employeeId || ""} onValueChange={v => updateField("employeeId", v)}>
                  <SelectTrigger data-testid="select-employee"><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>
                    {employees?.map(e => <SelectItem key={e.id} value={e.id}>{e.fullName}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Company</Label>
                <Input value={form.company || ""} onChange={e => updateField("company", e.target.value)} data-testid="input-company" />
              </div>
              <div>
                <Label>Role / Position</Label>
                <Input value={form.role || ""} onChange={e => updateField("role", e.target.value)} data-testid="input-role" />
              </div>
              <div>
                <Label>Start Date</Label>
                <Input type="date" value={form.startDate || ""} onChange={e => updateField("startDate", e.target.value)} data-testid="input-startDate" />
              </div>
              <div>
                <Label>End Date</Label>
                <Input type="date" value={form.endDate || ""} onChange={e => updateField("endDate", e.target.value)} placeholder="Leave empty for current" data-testid="input-endDate" />
              </div>
              <div className="sm:col-span-2">
                <Label>Description</Label>
                <Textarea value={form.description || ""} onChange={e => updateField("description", e.target.value)} rows={3} data-testid="input-description" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Achievements</h3>
            <div className="space-y-2">
              {(form.achievements || []).map((ach, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Badge variant="secondary" className="gap-1 text-xs" data-testid={`achievement-tag-${i}`}>
                    {ach}
                    <button type="button" onClick={() => removeAchievement(ach)} className="ml-0.5 hover:text-destructive" data-testid={`achievement-remove-${i}`}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={achInput}
                onChange={e => setAchInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addAchievement(); } }}
                placeholder="Add an achievement..."
                className="flex-1"
                data-testid="input-achievement"
              />
              <Button type="button" variant="outline" size="sm" onClick={addAchievement} data-testid="button-add-achievement">
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          </Card>
        </motion.div>

        <div className="flex items-center justify-end gap-3 pb-4">
          <Link href={backUrl}><Button type="button" variant="outline" data-testid="button-cancel-bottom">Cancel</Button></Link>
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save">
            <Save className="w-4 h-4 mr-1" />
            {mutation.isPending ? "Saving..." : isNew ? "Add Experience" : "Save Changes"}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
