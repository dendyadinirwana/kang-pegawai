import { useQuery } from "@tanstack/react-query";
import { type Employee } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { StatCard } from "@/components/stat-card";
import { SectionHeader } from "@/components/section-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Users, Building2, Briefcase, Lightbulb, Heart } from "lucide-react";

function getTopItems(arr: string[], limit = 8): { name: string; count: number }[] {
  const counts: Record<string, number> = {};
  arr.forEach((item) => { counts[item] = (counts[item] || 0) + 1; });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

export default function Dashboard() {
  const { data: employees, isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  if (isLoading) {
    return (
      <PageContainer title="Dashboard" subtitle="Overview of your organization">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[110px] rounded-md" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[280px] rounded-md" />
          <Skeleton className="h-[280px] rounded-md" />
        </div>
      </PageContainer>
    );
  }

  const data = employees || [];
  const totalEmployees = data.length;
  const activeCount = data.filter((e) => e.employmentStatus === "active").length;
  const remoteCount = data.filter((e) => e.employmentStatus === "remote").length;
  const divisions = [...new Set(data.map((e) => e.division))];

  const divisionCounts = divisions.map((div) => ({
    name: div,
    count: data.filter((e) => e.division === div).length,
  })).sort((a, b) => b.count - a.count);

  const statusCounts = [
    { name: "Active", count: data.filter((e) => e.employmentStatus === "active").length },
    { name: "Remote", count: data.filter((e) => e.employmentStatus === "remote").length },
    { name: "On Leave", count: data.filter((e) => e.employmentStatus === "on-leave").length },
    { name: "Contract", count: data.filter((e) => e.employmentStatus === "contract").length },
  ].filter((s) => s.count > 0);

  const allSkills = data.flatMap((e) => e.skills);
  const topSkills = getTopItems(allSkills);

  const allInterests = data.flatMap((e) => e.interests);
  const topInterests = getTopItems(allInterests);

  const maxDivCount = Math.max(...divisionCounts.map((d) => d.count));

  return (
    <PageContainer title="Dashboard" subtitle="Overview of your organization">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Employees" value={totalEmployees} icon={Users} index={0} />
        <StatCard label="Divisions" value={divisions.length} icon={Building2} index={1} />
        <StatCard label="Active" value={activeCount} icon={Briefcase} description={`${Math.round((activeCount / totalEmployees) * 100)}% of total`} index={2} />
        <StatCard label="Remote" value={remoteCount} icon={Briefcase} description={`${Math.round((remoteCount / totalEmployees) * 100)}% of total`} index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.15 }}>
          <Card className="p-5">
            <SectionHeader title="By Division" />
            <div className="space-y-3">
              {divisionCounts.map((div) => (
                <div key={div.name} className="flex items-center gap-3" data-testid={`division-${div.name.toLowerCase().replace(/\s/g, '-')}`}>
                  <span className="text-sm w-28 flex-shrink-0 text-muted-foreground">{div.name}</span>
                  <div className="flex-1 h-6 bg-accent rounded-sm overflow-hidden">
                    <motion.div
                      className="h-full bg-primary/20 rounded-sm"
                      initial={{ width: 0 }}
                      animate={{ width: `${(div.count / maxDivCount) * 100}%` }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    />
                  </div>
                  <span className="text-sm font-medium w-6 text-right">{div.count}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.2 }}>
          <Card className="p-5">
            <SectionHeader title="By Status" />
            <div className="space-y-3">
              {statusCounts.map((status) => (
                <div key={status.name} className="flex items-center justify-between" data-testid={`status-${status.name.toLowerCase().replace(/\s/g, '-')}`}>
                  <span className="text-sm text-muted-foreground">{status.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{status.count}</span>
                    <span className="text-xs text-muted-foreground">({Math.round((status.count / totalEmployees) * 100)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.25 }}>
          <Card className="p-5">
            <SectionHeader title="Top Skills" />
            <div className="flex flex-wrap gap-2">
              {topSkills.map((skill) => (
                <Badge key={skill.name} variant="secondary" data-testid={`badge-skill-${skill.name.toLowerCase().replace(/\s/g, '-')}`}>
                  {skill.name}
                  <span className="ml-1.5 text-muted-foreground">{skill.count}</span>
                </Badge>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.3 }}>
          <Card className="p-5">
            <SectionHeader title="Top Interests" />
            <div className="flex flex-wrap gap-2">
              {topInterests.map((interest) => (
                <Badge key={interest.name} variant="outline" data-testid={`badge-interest-${interest.name.toLowerCase().replace(/\s/g, '-')}`}>
                  {interest.name}
                  <span className="ml-1.5 text-muted-foreground">{interest.count}</span>
                </Badge>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </PageContainer>
  );
}
