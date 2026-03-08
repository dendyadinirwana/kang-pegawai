import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { useTranslation } from "react-i18next";
import { type Employee } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion } from "framer-motion";
import { ArrowLeft, Save, X, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function TagInput({ label, values, onChange, testId, placeholder }: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  testId: string;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !values.includes(trimmed)) {
      onChange([...values, trimmed]);
      setInput("");
    }
  };

  const removeTag = (tag: string) => {
    onChange(values.filter((v) => v !== tag));
  };

  return (
    <div>
      <Label className="text-sm">{label}</Label>
      <div className="flex flex-wrap gap-1.5 mt-1.5 mb-2">
        {values.map((tag) => (
          <Badge key={tag} variant="secondary" className="gap-1" data-testid={`${testId}-tag-${tag}`}>
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="ml-0.5 hover:text-destructive"
              data-testid={`${testId}-remove-${tag}`}
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
          placeholder={placeholder || label}
          className="flex-1"
          data-testid={`${testId}-input`}
        />
        <Button type="button" variant="outline" size="sm" onClick={addTag} data-testid={`${testId}-add`}>
          <Plus className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

function EducationEditor({ items, onChange, t }: {
  items: { degree: string; institution: string; year: string }[];
  onChange: (items: { degree: string; institution: string; year: string }[]) => void;
  t: (key: string) => string;
}) {
  const addItem = () => onChange([...items, { degree: "", institution: "", year: "" }]);
  const removeItem = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const updateItem = (idx: number, field: string, value: string) => {
    const updated = items.map((item, i) => i === idx ? { ...item, [field]: value } : item);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
          <div>
            <Label className="text-xs">{t("employeeEdit.degree")}</Label>
            <Input value={item.degree} onChange={(e) => updateItem(idx, "degree", e.target.value)} data-testid={`education-degree-${idx}`} />
          </div>
          <div>
            <Label className="text-xs">{t("employeeEdit.institution")}</Label>
            <Input value={item.institution} onChange={(e) => updateItem(idx, "institution", e.target.value)} data-testid={`education-institution-${idx}`} />
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label className="text-xs">{t("employeeEdit.year")}</Label>
              <Input value={item.year} onChange={(e) => updateItem(idx, "year", e.target.value)} data-testid={`education-year-${idx}`} />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(idx)} data-testid={`education-remove-${idx}`}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addItem} data-testid="button-add-education">
        <Plus className="w-3 h-3 mr-1" /> {t("employeeEdit.addEducation")}
      </Button>
    </div>
  );
}

function CertificationEditor({ items, onChange, t }: {
  items: { name: string; issuer: string; year: string }[];
  onChange: (items: { name: string; issuer: string; year: string }[]) => void;
  t: (key: string) => string;
}) {
  const addItem = () => onChange([...items, { name: "", issuer: "", year: "" }]);
  const removeItem = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const updateItem = (idx: number, field: string, value: string) => {
    const updated = items.map((item, i) => i === idx ? { ...item, [field]: value } : item);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
          <div>
            <Label className="text-xs">{t("employeeEdit.name")}</Label>
            <Input value={item.name} onChange={(e) => updateItem(idx, "name", e.target.value)} data-testid={`cert-name-${idx}`} />
          </div>
          <div>
            <Label className="text-xs">{t("employeeEdit.issuer")}</Label>
            <Input value={item.issuer} onChange={(e) => updateItem(idx, "issuer", e.target.value)} data-testid={`cert-issuer-${idx}`} />
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label className="text-xs">{t("employeeEdit.year")}</Label>
              <Input value={item.year} onChange={(e) => updateItem(idx, "year", e.target.value)} data-testid={`cert-year-${idx}`} />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(idx)} data-testid={`cert-remove-${idx}`}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addItem} data-testid="button-add-certification">
        <Plus className="w-3 h-3 mr-1" /> {t("employeeEdit.addCertification")}
      </Button>
    </div>
  );
}

export default function EmployeeEdit() {
  const { t } = useTranslation();
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isNew = params.id === "new" || !params.id;

  const { data: employee, isLoading } = useQuery<Employee>({
    queryKey: ["/api/employees", params.id],
    enabled: !isNew,
  });

  const [form, setForm] = useState<Partial<Employee>>({});
  const [initialized, setInitialized] = useState(false);

  if (employee && !initialized) {
    setForm({ ...employee });
    setInitialized(true);
  }

  if (isNew && !initialized) {
    setForm({
      employeeId: "",
      fullName: "",
      profilePhoto: "",
      email: "",
      phone: "",
      title: "",
      division: "",
      employmentStatus: "active",
      workLocation: "",
      joinDate: new Date().toISOString().split("T")[0],
      bio: "",
      skills: [],
      interests: [],
      tools: [],
      languages: [],
      education: [],
      certifications: [],
      linkedIn: "",
      portfolio: "",
      atsSummary: "",
    });
    setInitialized(true);
  }

  const mutation = useMutation({
    mutationFn: async (data: Partial<Employee>) => {
      if (isNew) {
        await apiRequest("POST", "/api/employees", data);
      } else {
        await apiRequest("PATCH", `/api/employees/${params.id}`, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({ title: isNew ? t("employeeEdit.employeeCreated") : t("employeeEdit.profileUpdated") });
      if (isNew) {
        setLocation("/employees");
      } else {
        setLocation(`/employees/${params.id}`);
      }
    },
    onError: (error: Error) => {
      toast({ title: t("employeeEdit.error"), description: error.message, variant: "destructive" });
    },
  });

  const updateField = (field: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { id, ...data } = form as Employee;
    mutation.mutate(data);
  };

  if (!isNew && isLoading) {
    return (
      <PageContainer title={t("employeeEdit.editTitle")} subtitle={t("common.loading")}>
        <div className="max-w-3xl space-y-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-md" />
          ))}
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={isNew ? t("employeeEdit.addTitle") : t("employeeEdit.editTitle")}
      subtitle={isNew ? t("employeeEdit.addSubtitle") : t("employeeEdit.editSubtitle", { name: form.fullName || "" })}
      actions={
        <Link href={isNew ? "/employees" : `/employees/${params.id}`}>
          <Button variant="ghost" size="sm" data-testid="button-cancel">
            <ArrowLeft className="w-4 h-4 mr-1" />
            {t("actions.cancel")}
          </Button>
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("employeeEdit.employeeId")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>{t("employeeEdit.employeeId")}</Label>
                <Input value={form.employeeId || ""} onChange={(e) => updateField("employeeId", e.target.value)} data-testid="input-employeeId" />
              </div>
              <div>
                <Label>{t("employeeEdit.fullName")}</Label>
                <Input value={form.fullName || ""} onChange={(e) => updateField("fullName", e.target.value)} data-testid="input-fullName" />
              </div>
              <div>
                <Label>{t("employeeEdit.email")}</Label>
                <Input type="email" value={form.email || ""} onChange={(e) => updateField("email", e.target.value)} data-testid="input-email" />
              </div>
              <div>
                <Label>{t("employeeEdit.phone")}</Label>
                <Input value={form.phone || ""} onChange={(e) => updateField("phone", e.target.value)} data-testid="input-phone" />
              </div>
              <div>
                <Label>{t("employeeEdit.titleField")}</Label>
                <Input value={form.title || ""} onChange={(e) => updateField("title", e.target.value)} data-testid="input-title" />
              </div>
              <div>
                <Label>{t("employeeEdit.division")}</Label>
                <Input value={form.division || ""} onChange={(e) => updateField("division", e.target.value)} data-testid="input-division" />
              </div>
              <div>
                <Label>{t("employeeEdit.employmentStatus")}</Label>
                <Select value={form.employmentStatus || "active"} onValueChange={(v) => updateField("employmentStatus", v)}>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t("status.active")}</SelectItem>
                    <SelectItem value="on-leave">{t("status.onLeave")}</SelectItem>
                    <SelectItem value="remote">{t("status.remote")}</SelectItem>
                    <SelectItem value="contract">{t("status.contract")}</SelectItem>
                    <SelectItem value="terminated">{t("status.terminated")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("employeeEdit.workLocation")}</Label>
                <Input value={form.workLocation || ""} onChange={(e) => updateField("workLocation", e.target.value)} data-testid="input-workLocation" />
              </div>
              <div>
                <Label>{t("employeeEdit.joinDate")}</Label>
                <Input type="date" value={form.joinDate || ""} onChange={(e) => updateField("joinDate", e.target.value)} data-testid="input-joinDate" />
              </div>
              <div>
                <Label>{t("employeeEdit.profilePhoto")}</Label>
                <Input value={form.profilePhoto || ""} onChange={(e) => updateField("profilePhoto", e.target.value)} data-testid="input-profilePhoto" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("employeeEdit.bio")} & {t("employeeEdit.atsSummary")}</h3>
            <div>
              <Label>{t("employeeEdit.bio")}</Label>
              <Textarea value={form.bio || ""} onChange={(e) => updateField("bio", e.target.value)} rows={4} data-testid="input-bio" />
            </div>
            <div>
              <Label>{t("employeeEdit.atsSummary")}</Label>
              <Textarea value={form.atsSummary || ""} onChange={(e) => updateField("atsSummary", e.target.value)} rows={3} data-testid="input-atsSummary" />
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("employeeEdit.skills")} & {t("employeeEdit.interests")}</h3>
            <TagInput label={t("employeeEdit.skills")} values={form.skills || []} onChange={(v) => updateField("skills", v)} testId="skills" placeholder={t("employeeEdit.addSkills")} />
            <TagInput label={t("employeeEdit.interests")} values={form.interests || []} onChange={(v) => updateField("interests", v)} testId="interests" placeholder={t("employeeEdit.addInterests")} />
            <TagInput label={t("employeeEdit.tools")} values={form.tools || []} onChange={(v) => updateField("tools", v)} testId="tools" placeholder={t("employeeEdit.addTools")} />
            <TagInput label={t("employeeEdit.languages")} values={form.languages || []} onChange={(v) => updateField("languages", v)} testId="languages" placeholder={t("employeeEdit.addLanguages")} />
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.15 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("employeeDetail.education")}</h3>
            <EducationEditor items={form.education || []} onChange={(v) => updateField("education", v)} t={t} />
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("employeeDetail.certifications")}</h3>
            <CertificationEditor items={form.certifications || []} onChange={(v) => updateField("certifications", v)} t={t} />
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.25 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">{t("employeeEdit.linkedIn").replace(" URL", "")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>{t("employeeEdit.linkedIn")}</Label>
                <Input value={form.linkedIn || ""} onChange={(e) => updateField("linkedIn", e.target.value)} data-testid="input-linkedIn" />
              </div>
              <div>
                <Label>{t("employeeEdit.portfolio")}</Label>
                <Input value={form.portfolio || ""} onChange={(e) => updateField("portfolio", e.target.value)} data-testid="input-portfolio" />
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="flex items-center justify-end gap-3 pb-4">
          <Link href={isNew ? "/employees" : `/employees/${params.id}`}>
            <Button type="button" variant="outline" data-testid="button-cancel-bottom">
              {t("actions.cancel")}
            </Button>
          </Link>
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save">
            <Save className="w-4 h-4 mr-1" />
            {mutation.isPending ? t("actions.saving") : isNew ? t("employeeEdit.createEmployee") : t("employeeEdit.saveChanges")}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
