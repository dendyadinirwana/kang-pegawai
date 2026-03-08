import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusKeyMap: Record<string, string> = {
  active: "status.active",
  "on-leave": "status.onLeave",
  remote: "status.remote",
  contract: "status.contract",
  terminated: "status.terminated",
};

const variantMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  "on-leave": "secondary",
  remote: "outline",
  contract: "secondary",
  terminated: "destructive",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useTranslation();
  const key = statusKeyMap[status];
  const label = key ? t(key) : status;
  const variant = variantMap[status] || "secondary";
  return (
    <Badge
      variant={variant}
      className={cn("text-xs", className)}
      data-testid={`badge-status-${status}`}
    >
      {label}
    </Badge>
  );
}
