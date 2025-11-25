import { useQuery } from "@tanstack/react-query";
import { IframeSandbox } from "./iframe-sandbox";
import type { Plugin, PluginManifest } from "@shared/schema";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface PluginMountPointProps {
  type: "sidebar" | "toolbar";
  id: string;
}

export function PluginMountPoint({ type, id }: PluginMountPointProps) {
  const { data: plugins } = useQuery<Plugin[]>({
    queryKey: ["/api/plugins/installed"],
  });

  // Find plugins that want to mount at this location
  const mountablePlugins = plugins?.filter((plugin) => {
    if (!plugin.enabled) return false;
    
    // Normalize manifest: handle both object and stringified JSON
    let manifest: PluginManifest;
    if (typeof plugin.manifest === 'string') {
      try {
        manifest = JSON.parse(plugin.manifest);
      } catch {
        console.error("Failed to parse plugin manifest:", plugin.id);
        return false;
      }
    } else {
      manifest = plugin.manifest as PluginManifest;
    }
    
    return manifest.mountPoints?.some((mp) => mp.type === type && mp.id === id);
  });

  if (!mountablePlugins || mountablePlugins.length === 0) {
    return (
      <div className="p-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            No plugins are mounted at this location. Install and enable plugins from the Plugin Registry.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {mountablePlugins.map((plugin) => {
        // Normalize manifest: handle both object and stringified JSON
        let manifest: PluginManifest;
        if (typeof plugin.manifest === 'string') {
          try {
            manifest = JSON.parse(plugin.manifest);
          } catch {
            console.error("Failed to parse plugin manifest:", plugin.id);
            return null;
          }
        } else {
          manifest = plugin.manifest as PluginManifest;
        }
        
        const mountPoint = manifest.mountPoints?.find((mp) => mp.type === type && mp.id === id);
        
        return (
          <Card key={plugin.id} className="overflow-hidden">
            <CardHeader className="py-3 px-4 bg-muted/50">
              <CardTitle className="text-sm font-medium">{mountPoint?.label || manifest.displayName}</CardTitle>
            </CardHeader>
            <div className="min-h-[200px] max-h-[400px] overflow-auto">
              <IframeSandbox
                manifest={manifest}
                enabled={plugin.enabled}
                mountPointId={id}
                onError={(error) => console.error("Plugin error:", error)}
              />
            </div>
          </Card>
        );
      })}
    </div>
  );
}
