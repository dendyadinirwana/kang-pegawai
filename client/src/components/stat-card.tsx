import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  index?: number;
}

export function StatCard({ label, value, icon: Icon, description, index = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: "easeOut" }}
    >
      <Card className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider" data-testid={`text-stat-label-${label.toLowerCase().replace(/\s/g, '-')}`}>{label}</p>
            <p className="text-2xl font-serif font-semibold tracking-tight" data-testid={`text-stat-value-${label.toLowerCase().replace(/\s/g, '-')}`}>{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
          <div className="w-9 h-9 rounded-md bg-accent flex items-center justify-center flex-shrink-0">
            <Icon className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
