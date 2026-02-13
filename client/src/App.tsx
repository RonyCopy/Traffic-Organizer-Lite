import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/layout/sidebar";
import Dashboard from "@/pages/dashboard";
import DailyLog from "@/pages/daily-log";
import FocusMode from "@/pages/focus";
import History from "@/pages/history";
import Planner from "@/pages/planner";
import Offers from "@/pages/offers";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="flex min-h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar />
      
      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 h-full min-h-screen overflow-auto">
        <div className="container mx-auto p-4 lg:p-8 max-w-7xl">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/offers" component={Offers} />
            <Route path="/planner" component={Planner} />
            <Route path="/log" component={DailyLog} />
            <Route path="/focus" component={FocusMode} />
            <Route path="/history" component={History} />
            <Route component={NotFound} />
          </Switch>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
