import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import AuthPage from "@/pages/auth-page";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import EmployeeList from "@/pages/employee-list";
import EmployeeDetail from "@/pages/employee-detail";
import EmployeeEdit from "@/pages/employee-edit";
import ProjectList from "@/pages/project-list";
import ProjectDetail from "@/pages/project-detail";
import ProjectEdit from "@/pages/project-edit";
import WorkOutputList from "@/pages/work-output-list";
import WorkOutputEdit from "@/pages/work-output-edit";
import ExperienceEdit from "@/pages/experience-edit";
import AtsCvPreview from "@/pages/ats-cv-preview";
import ExportCenter from "@/pages/export-center";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/employees" component={EmployeeList} />
      <Route path="/employees/new" component={EmployeeEdit} />
      <Route path="/employees/:id/cv" component={AtsCvPreview} />
      <Route path="/employees/:id/edit" component={EmployeeEdit} />
      <Route path="/employees/:id" component={EmployeeDetail} />
      <Route path="/projects" component={ProjectList} />
      <Route path="/projects/new" component={ProjectEdit} />
      <Route path="/projects/:id/edit" component={ProjectEdit} />
      <Route path="/projects/:id" component={ProjectDetail} />
      <Route path="/outputs" component={WorkOutputList} />
      <Route path="/outputs/new" component={WorkOutputEdit} />
      <Route path="/outputs/:id/edit" component={WorkOutputEdit} />
      <Route path="/experiences/new" component={ExperienceEdit} />
      <Route path="/experiences/:id/edit" component={ExperienceEdit} />
      <Route path="/exports" component={ExportCenter} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedApp() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center gap-2 p-2 border-b sticky top-0 z-50 bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-auto">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center animate-pulse">
          <span className="text-primary-foreground font-serif text-sm font-bold">P</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
