import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { type Employee, type Project, type WorkOutput, type Experience } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { StatCard } from "@/components/stat-card";
import { SectionHeader } from "@/components/section-header";
import { EmployeeAvatar } from "@/components/employee-avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import {
  Users, Building2, Briefcase, FolderKanban, FileText, TrendingUp,
  Target, BarChart3
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  LineChart, Line, CartesianGrid
} from "recharts";

const COLORS = ["#8b7355", "#a0926c", "#b5aa83", "#c9c19a", "#6b8f71", "#7ea882", "#91c193", "#a4daa4", "#7b8fa8", "#8ea3b8"];

function getTopItems(arr: string[], limit = 8): { name: string; count: number }[] {
  const counts: Record<string, number> = {};
  arr.forEach(item => { counts[item] = (counts[item] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name, count]) => ({ name, count }));
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { data: employees, isLoading: empLoading } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });
  const { data: projects, isLoading: projLoading } = useQuery<Project[]>({ queryKey: ["/api/projects"] });
  const { data: workOutputs, isLoading: woLoading } = useQuery<WorkOutput[]>({ queryKey: ["/api/work-outputs"] });
  const { data: experiences, isLoading: expLoading } = useQuery<Experience[]>({ queryKey: ["/api/experiences"] });

  const isLoading = empLoading || projLoading || woLoading || expLoading;

  const monthKeys = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];

  const stats = useMemo(() => {
    if (!employees || !projects || !workOutputs || !experiences) return null;

    const totalEmployees = employees.length;
    const activeCount = employees.filter(e => e.employmentStatus === "active").length;
    const remoteCount = employees.filter(e => e.employmentStatus === "remote").length;
    const divisions = [...new Set(employees.map(e => e.division))];

    const activeProjects = projects.filter(p => p.status === "active").length;
    const totalOutputs = workOutputs.length;

    const avgExp = experiences.length > 0
      ? (() => {
          const empExpYears = new Map<string, number>();
          experiences.forEach(exp => {
            const end = exp.endDate ? new Date(exp.endDate) : new Date();
            const start = new Date(exp.startDate);
            const years = (end.getTime() - start.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
            empExpYears.set(exp.employeeId, (empExpYears.get(exp.employeeId) || 0) + years);
          });
          const total = Array.from(empExpYears.values()).reduce((a, b) => a + b, 0);
          return Math.round((total / empExpYears.size) * 10) / 10;
        })()
      : 0;

    const divisionCounts = divisions.map(div => ({
      name: div,
      count: employees.filter(e => e.division === div).length,
    })).sort((a, b) => b.count - a.count);

    const statusCounts = [
      { name: "active", value: activeCount },
      { name: "remote", value: remoteCount },
      { name: "onLeave", value: employees.filter(e => e.employmentStatus === "on-leave").length },
      { name: "contract", value: employees.filter(e => e.employmentStatus === "contract").length },
    ].filter(s => s.value > 0);

    const projectStatusCounts = [
      { name: "active", value: projects.filter(p => p.status === "active").length },
      { name: "completed", value: projects.filter(p => p.status === "completed").length },
      { name: "planning", value: projects.filter(p => p.status === "planning").length },
      { name: "onHold", value: projects.filter(p => p.status === "on-hold").length },
    ].filter(s => s.value > 0);

    const outputCategoryCounts = (() => {
      const counts: Record<string, number> = {};
      workOutputs.forEach(o => { counts[o.category] = (counts[o.category] || 0) + 1; });
      return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    })();

    const topContributors = (() => {
      const counts: Record<string, number> = {};
      workOutputs.forEach(o => { counts[o.employeeId] = (counts[o.employeeId] || 0) + 1; });
      return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([empId, count]) => {
          const emp = employees.find(e => e.id === empId);
          return { name: emp?.fullName || t("common.unknown"), count, id: empId };
        });
    })();

    const allSkills = employees.flatMap(e => e.skills);
    const topSkills = getTopItems(allSkills, 6);
    const radarData = topSkills.map(s => ({ skill: s.name, count: s.count }));

    const joinsByMonth = (() => {
      const months: Record<string, number> = {};
      employees.forEach(e => {
        const d = new Date(e.joinDate);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        months[key] = (months[key] || 0) + 1;
      });
      return Object.entries(months)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-8)
        .map(([month, count]) => {
          const [y, m] = month.split("-");
          const monthIdx = parseInt(m) - 1;
          return { month: `${monthIdx}`, year: y.slice(2), count };
        });
    })();

    const allInterests = employees.flatMap(e => e.interests);
    const topInterests = getTopItems(allInterests);

    return {
      totalEmployees, activeCount, remoteCount, divisions, activeProjects,
      totalOutputs, avgExp, divisionCounts, statusCounts, projectStatusCounts,
      outputCategoryCounts, topContributors, radarData, joinsByMonth,
      topSkills, topInterests
    };
  }, [employees, projects, workOutputs, experiences]);

  if (isLoading || !stats) {
    return (
      <PageContainer title={t("dashboard.title")} subtitle={t("dashboard.subtitle")}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-[110px] rounded-md" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[300px] rounded-md" />
          <Skeleton className="h-[300px] rounded-md" />
        </div>
      </PageContainer>
    );
  }

  const maxDivCount = Math.max(...stats.divisionCounts.map(d => d.count));

  const statusCountsDisplay = stats.statusCounts.map(s => ({
    ...s,
    displayName: t(`status.${s.name}`),
  }));

  const projectStatusDisplay = stats.projectStatusCounts.map(s => ({
    ...s,
    displayName: t(`status.${s.name}`),
  }));

  const joinsByMonthDisplay = stats.joinsByMonth.map(j => ({
    ...j,
    monthLabel: `${t(`months.${monthKeys[parseInt(j.month)]}`)} ${j.year}`,
  }));

  return (
    <PageContainer title={t("dashboard.title")} subtitle={t("dashboard.subtitle")}>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label={t("dashboard.totalEmployees")} value={stats.totalEmployees} icon={Users} index={0} />
        <StatCard label={t("dashboard.divisions")} value={stats.divisions.length} icon={Building2} index={1} />
        <StatCard label={t("dashboard.activeProjects")} value={stats.activeProjects} icon={FolderKanban} index={2} />
        <StatCard label={t("dashboard.workOutputs")} value={stats.totalOutputs} icon={FileText} index={3} />
        <StatCard label={t("dashboard.activeStaff")} value={stats.activeCount} icon={Briefcase} description={`${Math.round((stats.activeCount / stats.totalEmployees) * 100)}% ${t("common.ofTotal")}`} index={4} />
        <StatCard label={t("dashboard.remote")} value={stats.remoteCount} icon={Target} description={`${Math.round((stats.remoteCount / stats.totalEmployees) * 100)}% ${t("common.ofTotal")}`} index={5} />
        <StatCard label={t("dashboard.avgExperience")} value={`${stats.avgExp}y`} icon={TrendingUp} description={t("common.yearsPerEmployee")} index={6} />
        <StatCard label={t("dashboard.completedProjects")} value={stats.projectStatusCounts.find(p => p.name === "completed")?.value || 0} icon={BarChart3} index={7} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.15 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.staffByDivision")} />
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.divisionCounts} layout="vertical" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 11, fill: "#888" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e5e5" }} />
                  <Bar dataKey="count" fill="#8b7355" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.2 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.employeeStatus")} />
            <div className="h-[220px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusCountsDisplay} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" nameKey="displayName">
                    {statusCountsDisplay.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e5e5" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 ml-2">
                {statusCountsDisplay.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-muted-foreground">{s.displayName}</span>
                    <span className="font-medium">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.25 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.hiringTimeline")} />
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={joinsByMonthDisplay} margin={{ left: -10, right: 10, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 10, fill: "#888" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#888" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e5e5" }} />
                  <Line type="monotone" dataKey="count" stroke="#8b7355" strokeWidth={2} dot={{ r: 3, fill: "#8b7355" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.3 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.skillDistribution")} />
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius={70} data={stats.radarData}>
                  <PolarGrid stroke="#e5e5e5" />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 9, fill: "#888" }} />
                  <Radar dataKey="count" stroke="#6b8f71" fill="#6b8f71" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.35 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.projectStatus")} />
            <div className="h-[200px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={projectStatusDisplay} cx="50%" cy="50%" outerRadius={70} dataKey="value" nameKey="displayName" label={({ displayName, value }) => `${displayName}: ${value}`} labelLine={false}>
                    {projectStatusDisplay.map((_, i) => <Cell key={i} fill={COLORS[(i + 4) % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e5e5" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.4 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.outputCategories")} />
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.outputCategoryCounts} margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#888" }} axisLine={false} tickLine={false} />
                  <YAxis hide allowDecimals={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e5e5" }} />
                  <Bar dataKey="value" fill="#7b8fa8" radius={[4, 4, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.45 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.topContributors")} />
            <div className="space-y-3">
              {stats.topContributors.map((c, i) => (
                <Link href={`/employees/${c.id}`} key={c.id}>
                  <div className="flex items-center gap-3 p-2 rounded-md hover:bg-accent/50 transition-colors cursor-pointer" data-testid={`link-contributor-${c.id}`}>
                    <span className="text-xs font-medium text-muted-foreground w-4">{i + 1}</span>
                    <EmployeeAvatar name={c.name} photo="" size="sm" />
                    <span className="text-sm flex-1">{c.name}</span>
                    <Badge variant="secondary" className="text-[10px]">{t("common.outputs", { count: c.count })}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.5 }}>
          <Card className="p-5">
            <SectionHeader title={t("dashboard.topSkills")} />
            <div className="flex flex-wrap gap-2 mb-6">
              {stats.topSkills.map(skill => (
                <Badge key={skill.name} variant="secondary" data-testid={`badge-skill-${skill.name.toLowerCase().replace(/\s/g, '-')}`}>
                  {skill.name} <span className="ml-1.5 text-muted-foreground">{skill.count}</span>
                </Badge>
              ))}
            </div>
            <SectionHeader title={t("dashboard.topInterests")} />
            <div className="flex flex-wrap gap-2">
              {stats.topInterests.map(interest => (
                <Badge key={interest.name} variant="outline" data-testid={`badge-interest-${interest.name.toLowerCase().replace(/\s/g, '-')}`}>
                  {interest.name} <span className="ml-1.5 text-muted-foreground">{interest.count}</span>
                </Badge>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </PageContainer>
  );
}
