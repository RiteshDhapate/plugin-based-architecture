import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { PluginMountPoint } from "@/components/plugin-mount-point";
import NotFound from "@/pages/not-found";
import PluginRegistry from "@/pages/plugin-registry";
import InstalledPlugins from "@/pages/installed-plugins";
import PluginDetail from "@/pages/plugin-detail";
import AdminPanel from "@/pages/admin-panel";
import Settings from "@/pages/settings";
import { Separator } from "@/components/ui/separator";

function Router() {
  return (
    <Switch>
      <Route path="/" component={PluginRegistry} />
      <Route path="/installed" component={InstalledPlugins} />
      <Route path="/plugin/:name" component={PluginDetail} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            
            {/* Plugin sidebar mount point */}
            <div className="w-80 border-r border-sidebar-border bg-sidebar overflow-y-auto">
              <div className="p-3 border-b border-sidebar-border">
                <h3 className="text-sm font-semibold text-sidebar-foreground">Active Plugins</h3>
              </div>
              <PluginMountPoint type="sidebar" id="plugin-sidebar" />
            </div>

            <SidebarInset className="flex flex-col flex-1 overflow-hidden">
              <header className="flex items-center gap-2 p-4 border-b border-border bg-background">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <Separator orientation="vertical" className="h-4" />
                {/* Toolbar mount point */}
                <div className="flex-1 flex items-center gap-2">
                  <PluginMountPoint type="toolbar" id="plugin-toolbar" />
                </div>
              </header>
              <main className="flex-1 overflow-hidden">
                <Router />
              </main>
            </SidebarInset>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
