import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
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

function TagInput({ label, values, onChange, testId }: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  testId: string;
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
          placeholder={`Add ${label.toLowerCase()}...`}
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

function EducationEditor({ items, onChange }: {
  items: { degree: string; institution: string; year: string }[];
  onChange: (items: { degree: string; institution: string; year: string }[]) => void;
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
            <Label className="text-xs">Degree</Label>
            <Input value={item.degree} onChange={(e) => updateItem(idx, "degree", e.target.value)} data-testid={`education-degree-${idx}`} />
          </div>
          <div>
            <Label className="text-xs">Institution</Label>
            <Input value={item.institution} onChange={(e) => updateItem(idx, "institution", e.target.value)} data-testid={`education-institution-${idx}`} />
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label className="text-xs">Year</Label>
              <Input value={item.year} onChange={(e) => updateItem(idx, "year", e.target.value)} data-testid={`education-year-${idx}`} />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(idx)} data-testid={`education-remove-${idx}`}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addItem} data-testid="button-add-education">
        <Plus className="w-3 h-3 mr-1" /> Add Education
      </Button>
    </div>
  );
}

function CertificationEditor({ items, onChange }: {
  items: { name: string; issuer: string; year: string }[];
  onChange: (items: { name: string; issuer: string; year: string }[]) => void;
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
            <Label className="text-xs">Name</Label>
            <Input value={item.name} onChange={(e) => updateItem(idx, "name", e.target.value)} data-testid={`cert-name-${idx}`} />
          </div>
          <div>
            <Label className="text-xs">Issuer</Label>
            <Input value={item.issuer} onChange={(e) => updateItem(idx, "issuer", e.target.value)} data-testid={`cert-issuer-${idx}`} />
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label className="text-xs">Year</Label>
              <Input value={item.year} onChange={(e) => updateItem(idx, "year", e.target.value)} data-testid={`cert-year-${idx}`} />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(idx)} data-testid={`cert-remove-${idx}`}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addItem} data-testid="button-add-certification">
        <Plus className="w-3 h-3 mr-1" /> Add Certification
      </Button>
    </div>
  );
}

export default function EmployeeEdit() {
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
      toast({ title: isNew ? "Employee created" : "Profile updated" });
      if (isNew) {
        setLocation("/employees");
      } else {
        setLocation(`/employees/${params.id}`);
      }
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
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
      <PageContainer title="Edit Employee" subtitle="Loading...">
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
      title={isNew ? "Add Employee" : "Edit Profile"}
      subtitle={isNew ? "Create a new team member profile" : `Editing ${form.fullName || ""}`}
      actions={
        <Link href={isNew ? "/employees" : `/employees/${params.id}`}>
          <Button variant="ghost" size="sm" data-testid="button-cancel">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Cancel
          </Button>
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Basic Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Employee ID</Label>
                <Input value={form.employeeId || ""} onChange={(e) => updateField("employeeId", e.target.value)} data-testid="input-employeeId" />
              </div>
              <div>
                <Label>Full Name</Label>
                <Input value={form.fullName || ""} onChange={(e) => updateField("fullName", e.target.value)} data-testid="input-fullName" />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email || ""} onChange={(e) => updateField("email", e.target.value)} data-testid="input-email" />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.phone || ""} onChange={(e) => updateField("phone", e.target.value)} data-testid="input-phone" />
              </div>
              <div>
                <Label>Title</Label>
                <Input value={form.title || ""} onChange={(e) => updateField("title", e.target.value)} data-testid="input-title" />
              </div>
              <div>
                <Label>Division</Label>
                <Input value={form.division || ""} onChange={(e) => updateField("division", e.target.value)} data-testid="input-division" />
              </div>
              <div>
                <Label>Employment Status</Label>
                <Select value={form.employmentStatus || "active"} onValueChange={(v) => updateField("employmentStatus", v)}>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on-leave">On Leave</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Work Location</Label>
                <Input value={form.workLocation || ""} onChange={(e) => updateField("workLocation", e.target.value)} data-testid="input-workLocation" />
              </div>
              <div>
                <Label>Join Date</Label>
                <Input type="date" value={form.joinDate || ""} onChange={(e) => updateField("joinDate", e.target.value)} data-testid="input-joinDate" />
              </div>
              <div>
                <Label>Profile Photo URL</Label>
                <Input value={form.profilePhoto || ""} onChange={(e) => updateField("profilePhoto", e.target.value)} data-testid="input-profilePhoto" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Bio & Summary</h3>
            <div>
              <Label>Bio</Label>
              <Textarea value={form.bio || ""} onChange={(e) => updateField("bio", e.target.value)} rows={4} data-testid="input-bio" />
            </div>
            <div>
              <Label>ATS CV Summary</Label>
              <Textarea value={form.atsSummary || ""} onChange={(e) => updateField("atsSummary", e.target.value)} rows={3} data-testid="input-atsSummary" />
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Skills & Interests</h3>
            <TagInput label="Skills" values={form.skills || []} onChange={(v) => updateField("skills", v)} testId="skills" />
            <TagInput label="Interests" values={form.interests || []} onChange={(v) => updateField("interests", v)} testId="interests" />
            <TagInput label="Tools & Software" values={form.tools || []} onChange={(v) => updateField("tools", v)} testId="tools" />
            <TagInput label="Languages" values={form.languages || []} onChange={(v) => updateField("languages", v)} testId="languages" />
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.15 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Education</h3>
            <EducationEditor items={form.education || []} onChange={(v) => updateField("education", v)} />
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Certifications</h3>
            <CertificationEditor items={form.certifications || []} onChange={(v) => updateField("certifications", v)} />
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.25 }}>
          <Card className="p-5 space-y-4">
            <h3 className="font-serif text-sm font-semibold">Links</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>LinkedIn URL</Label>
                <Input value={form.linkedIn || ""} onChange={(e) => updateField("linkedIn", e.target.value)} data-testid="input-linkedIn" />
              </div>
              <div>
                <Label>Portfolio URL</Label>
                <Input value={form.portfolio || ""} onChange={(e) => updateField("portfolio", e.target.value)} data-testid="input-portfolio" />
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="flex items-center justify-end gap-3 pb-4">
          <Link href={isNew ? "/employees" : `/employees/${params.id}`}>
            <Button type="button" variant="outline" data-testid="button-cancel-bottom">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save">
            <Save className="w-4 h-4 mr-1" />
            {mutation.isPending ? "Saving..." : isNew ? "Create Employee" : "Save Changes"}
          </Button>
        </div>
      </form>
    </PageContainer>
  );
}
