import { motion } from "framer-motion";

interface PageContainerProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function PageContainer({ children, title, subtitle, actions }: PageContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col h-full"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap px-8 pt-8 pb-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight" data-testid="text-page-title">{title}</h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1" data-testid="text-page-subtitle">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
      <div className="flex-1 overflow-auto px-8 pb-8">
        {children}
      </div>
    </motion.div>
  );
}
