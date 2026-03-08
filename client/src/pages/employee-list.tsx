import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { type Employee } from "@shared/schema";
import { PageContainer } from "@/components/page-container";
import { SearchFilterBar } from "@/components/search-filter-bar";
import { EmployeeAvatar } from "@/components/employee-avatar";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Users, UserPlus, ArrowUpDown, MapPin, Calendar, Building2 } from "lucide-react";
import { Link } from "wouter";

type SortField = "name" | "joinDate";
type SortDir = "asc" | "desc";

export default function EmployeeList() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "id" ? "id-ID" : "en-US";
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("all");
  const [status, setStatus] = useState("all");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const { data: employees, isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const divisions = useMemo(() => {
    if (!employees) return [];
    return [...new Set(employees.map((e) => e.division))].sort();
  }, [employees]);

  const filtered = useMemo(() => {
    if (!employees) return [];
    let result = [...employees];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.title.toLowerCase().includes(q) ||
          e.division.toLowerCase().includes(q) ||
          e.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    if (division !== "all") {
      result = result.filter((e) => e.division === division);
    }

    if (status !== "all") {
      result = result.filter((e) => e.employmentStatus === status);
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") {
        cmp = a.fullName.localeCompare(b.fullName);
      } else {
        cmp = a.joinDate.localeCompare(b.joinDate);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [employees, search, division, status, sortField, sortDir]);

  const hasFilters = search !== "" || division !== "all" || status !== "all";

  const clearFilters = () => {
    setSearch("");
    setDivision("all");
    setStatus("all");
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  if (isLoading) {
    return (
      <PageContainer title={t("employees.title")} subtitle={t("employees.subtitle")}>
        <div className="space-y-4">
          <Skeleton className="h-9 w-full max-w-sm" />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-[180px] rounded-md" />
            ))}
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={t("employees.title")}
      subtitle={t("employees.count", { count: employees?.length || 0 })}
      actions={
        <Link href="/employees/new">
          <Button data-testid="button-add-employee">
            <UserPlus className="w-4 h-4 mr-2" />
            {t("employees.addEmployee")}
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <SearchFilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder={t("employees.searchPlaceholder")}
            filters={[
              {
                key: "division",
                label: t("employees.filterDivision"),
                value: division,
                options: [
                  { label: t("employees.allDivisions"), value: "all" },
                  ...divisions.map((d) => ({ label: d, value: d })),
                ],
                onChange: setDivision,
              },
              {
                key: "status",
                label: t("employees.filterStatus"),
                value: status,
                options: [
                  { label: t("employees.allStatuses"), value: "all" },
                  { label: t("status.active"), value: "active" },
                  { label: t("status.remote"), value: "remote" },
                  { label: t("status.onLeave"), value: "on-leave" },
                  { label: t("status.contract"), value: "contract" },
                ],
                onChange: setStatus,
              },
            ]}
            onClear={clearFilters}
            showClear={hasFilters}
          />
          <div className="flex items-center gap-1">
            <Button
              variant={sortField === "name" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => toggleSort("name")}
              data-testid="button-sort-name"
            >
              <ArrowUpDown className="w-3 h-3 mr-1" />
              {t("employees.sortName")}
            </Button>
            <Button
              variant={sortField === "joinDate" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => toggleSort("joinDate")}
              data-testid="button-sort-date"
            >
              <ArrowUpDown className="w-3 h-3 mr-1" />
              {t("employees.sortJoinDate")}
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={t("employees.emptyTitle")}
            description={hasFilters ? t("employees.emptySubtitle") : t("employees.emptyFirstTime")}
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={clearFilters} data-testid="button-clear-empty">
                  {t("actions.clearFilters")}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((employee, index) => (
              <motion.div
                key={employee.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
              >
                <Card
                  className="p-5 cursor-pointer hover-elevate transition-all"
                  onClick={() => setLocation(`/employees/${employee.id}`)}
                  data-testid={`card-employee-${employee.employeeId}`}
                >
                  <div className="flex items-start gap-4">
                    <EmployeeAvatar name={employee.fullName} photo={employee.profilePhoto} size="lg" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-medium text-sm truncate" data-testid={`text-name-${employee.employeeId}`}>{employee.fullName}</h3>
                          <p className="text-xs text-muted-foreground truncate">{employee.title}</p>
                        </div>
                        <StatusBadge status={employee.employmentStatus} />
                      </div>
                      <div className="mt-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Building2 className="w-3 h-3" />
                          <span>{employee.division}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{employee.workLocation}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          <span>{t("common.joinedDate", { date: new Date(employee.joinDate).toLocaleDateString(locale, { month: "short", year: "numeric" }) })}</span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {employee.skills.slice(0, 3).map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-[10px] px-1.5 py-0">
                            {skill}
                          </Badge>
                        ))}
                        {employee.skills.length > 3 && (
                          <span className="text-[10px] text-muted-foreground self-center">+{employee.skills.length - 3}</span>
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
    </PageContainer>
  );
}
