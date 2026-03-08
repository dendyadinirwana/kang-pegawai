import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { type Project, type Employee } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { SearchFilterBar } from "@/components/search-filter-bar";
import { SectionHeader } from "@/components/section-header";
import { EmptyState } from "@/components/empty-state";
import { EmployeeAvatar } from "@/components/employee-avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Plus, Calendar, Users, ArrowRight } from "lucide-react";

const statusColors: Record<string, string> = {
  planning: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  "on-hold": "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export default function ProjectList() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: projects, isLoading: projLoading } = useQuery<Project[]>({ queryKey: ["/api/projects"] });
  const { data: employees } = useQuery<Employee[]>({ queryKey: ["/api/employees"] });

  const empMap = useMemo(() => {
    const m = new Map<string, Employee>();
    employees?.forEach((e) => m.set(e.id, e));
    return m;
  }, [employees]);

  const filtered = useMemo(() => {
    if (!projects) return [];
    return projects.filter((p) => {
      const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [projects, search, statusFilter]);

  if (projLoading) {
    return (
      <PageContainer title="Projects" subtitle="Manage team projects and deliverables">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[220px] rounded-md" />)}
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Projects"
      subtitle={`${projects?.length || 0} projects`}
      actions={
        <Link href="/projects/new">
          <Button size="sm" data-testid="button-add-project">
            <Plus className="w-4 h-4 mr-1" /> New Project
          </Button>
        </Link>
      }
    >
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects..."
        filters={[
          {
            key: "status",
            label: "Status",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: "All Statuses", value: "all" },
              { label: "Planning", value: "planning" },
              { label: "Active", value: "active" },
              { label: "On Hold", value: "on-hold" },
              { label: "Completed", value: "completed" },
              { label: "Cancelled", value: "cancelled" },
            ],
          },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState title="No projects found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project, i) => {
            const owner = empMap.get(project.ownerId);
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
              >
                <Link href={`/projects/${project.id}`}>
                  <Card className="p-5 cursor-pointer hover:shadow-md transition-shadow h-full flex flex-col" data-testid={`card-project-${project.id}`}>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <h3 className="font-serif text-sm font-semibold leading-tight" data-testid={`text-project-name-${project.id}`}>{project.name}</h3>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${statusColors[project.status] || "bg-muted text-muted-foreground"}`} data-testid={`badge-status-${project.id}`}>
                        {project.status.replace("-", " ")}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4 flex-1">{project.description}</p>

                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(project.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</span>
                        {project.endDate && (
                          <span> — {new Date(project.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Users className="w-3 h-3" />
                        <span>{project.memberIds.length} members</span>
                      </div>

                      {owner && (
                        <div className="flex items-center gap-2 pt-1">
                          <EmployeeAvatar name={owner.fullName} photo={owner.profilePhoto} size="xs" />
                          <span className="text-xs text-muted-foreground">{owner.fullName}</span>
                        </div>
                      )}
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
