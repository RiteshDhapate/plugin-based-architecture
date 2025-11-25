import { Package, Puzzle, Settings, Code, Shield } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useState } from "react";

const menuItems = [
  {
    title: "Plugin Registry",
    url: "/",
    icon: Package,
    description: "Browse available plugins",
  },
  {
    title: "Installed Plugins",
    url: "/installed",
    icon: Puzzle,
    description: "Manage your plugins",
  },
  {
    title: "Admin Panel",
    url: "/admin",
    icon: Shield,
    description: "Security & permissions",
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
    description: "Configuration",
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [devMode, setDevMode] = useState(false);

  return (
    <Sidebar>
      <SidebarHeader className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary text-primary-foreground">
            <Puzzle className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-base font-semibold text-sidebar-foreground">
              Plugin Manager
            </h2>
            <p className="text-xs text-muted-foreground font-mono">v1.0.0</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                        <item.icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center justify-between gap-3 p-3 rounded-md bg-sidebar-accent">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-sidebar-accent-foreground" />
            <Label htmlFor="dev-mode" className="text-sm font-medium text-sidebar-accent-foreground cursor-pointer">
              Dev Mode
            </Label>
          </div>
          <Switch
            id="dev-mode"
            checked={devMode}
            onCheckedChange={setDevMode}
            data-testid="switch-dev-mode"
          />
        </div>
        {devMode && (
          <div className="mt-2">
            <Badge variant="secondary" className="text-xs font-mono">
              Development
            </Badge>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
