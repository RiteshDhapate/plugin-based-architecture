import { useQuery } from "@tanstack/react-query";
import { PluginCard } from "@/components/plugin-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Puzzle } from "lucide-react";
import type { Plugin } from "@shared/schema";

export default function InstalledPlugins() {
  const { data: plugins, isLoading, error } = useQuery<Plugin[]>({
    queryKey: ["/api/plugins/installed"],
  });

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-semibold text-foreground mb-2">
            Installed Plugins
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your installed plugins and their permissions
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-48 w-full" />
                </div>
              ))}
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                Failed to load installed plugins. Please try again later.
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !error && plugins && plugins.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Puzzle className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No plugins installed</h3>
              <p className="text-sm text-muted-foreground max-w-md mb-4">
                Get started by browsing the Plugin Registry and installing your first plugin
              </p>
            </div>
          )}

          {!isLoading && !error && plugins && plugins.length > 0 && (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm text-muted-foreground">
                  {plugins.length} plugin{plugins.length !== 1 ? "s" : ""} installed
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plugins.map((plugin) => {
                  const manifest = plugin.manifest as any;
                  return (
                    <PluginCard
                      key={plugin.id}
                      manifest={manifest}
                      enabled={plugin.enabled}
                      isInstalled
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
