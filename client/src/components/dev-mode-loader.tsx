import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Code, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { pluginManifestSchema } from "@shared/schema";

export function DevModeLoader() {
  const [manifestUrl, setManifestUrl] = useState("http://localhost:3001/plugin-manifest.json");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const loadMutation = useMutation({
    mutationFn: async (url: string) => {
      // Fetch manifest from provided URL
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch manifest from URL");
      }
      const manifest = await response.json();
      
      // Validate manifest
      const validation = pluginManifestSchema.safeParse(manifest);
      if (!validation.success) {
        throw new Error("Invalid manifest format: " + validation.error.errors[0]?.message);
      }
      
      // Try to install plugin
      try {
        return await apiRequest("POST", "/api/plugins/install", { manifest });
      } catch (err: any) {
        // If plugin already exists (409), try to update it instead
        if (err.message?.includes("already installed") || err.status === 409) {
          // For dev mode, allow reinstalling by uninstalling first
          try {
            // First, fetch the installed plugin to get its ID (backend uses UUID as id, manifest.name for lookups)
            const installedPlugins = await fetch("/api/plugins/installed").then(r => r.json());
            
            // Find by manifest.name, handling both object and string manifest formats
            const existingPlugin = installedPlugins.find((p: any) => {
              if (!p.manifest) return false;
              
              // Normalize manifest
              let pluginManifest;
              if (typeof p.manifest === 'string') {
                try {
                  pluginManifest = JSON.parse(p.manifest);
                } catch {
                  return false;
                }
              } else {
                pluginManifest = p.manifest;
              }
              
              return pluginManifest.name === manifest.name;
            });
            
            if (!existingPlugin) {
              throw new Error("Plugin exists but could not be found in installed list");
            }
            
            // Delete using the plugin's UUID id
            await apiRequest("DELETE", `/api/plugins/${existingPlugin.id}`, {});
            
            // Reinstall
            return await apiRequest("POST", "/api/plugins/install", { manifest });
          } catch (deleteErr: any) {
            throw new Error(`Plugin exists and could not be updated: ${deleteErr.message}`);
          }
        }
        throw err;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      setSuccess(true);
      setError(null);
    },
    onError: (err: any) => {
      setError(err.message || "Failed to load plugin");
      setSuccess(false);
    },
  });

  const handleLoad = () => {
    setError(null);
    setSuccess(false);
    loadMutation.mutate(manifestUrl);
  };

  return (
    <Card className="border-dashed border-2">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 text-primary">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              Development Mode
              <Badge variant="secondary" className="text-xs font-mono">
                DEV
              </Badge>
            </CardTitle>
            <CardDescription>
              Load plugins from your local development server
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="bg-yellow-500/10 border-yellow-500/20">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-sm text-yellow-800 dark:text-yellow-300">
            Development mode bypasses signature verification. Only use with trusted local plugins.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Label htmlFor="manifest-url" className="text-sm font-medium">
            Plugin Manifest URL
          </Label>
          <Input
            id="manifest-url"
            type="url"
            placeholder="http://localhost:3001/plugin-manifest.json"
            value={manifestUrl}
            onChange={(e) => setManifestUrl(e.target.value)}
            className="font-mono text-sm"
            data-testid="input-manifest-url"
          />
          <p className="text-xs text-muted-foreground">
            Enter the URL of your local plugin manifest file
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-500/10 border-green-500/20">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800 dark:text-green-300">
              Plugin loaded successfully! Check the Installed Plugins tab.
            </AlertDescription>
          </Alert>
        )}

        <Button
          onClick={handleLoad}
          disabled={loadMutation.isPending || !manifestUrl}
          className="w-full"
          data-testid="button-load-plugin"
        >
          {loadMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Loading Plugin...
            </>
          ) : (
            "Load Plugin"
          )}
        </Button>

        <div className="pt-4 border-t border-border">
          <h4 className="text-sm font-semibold mb-2">Quick Start</h4>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Run your plugin dev server (e.g., <code className="font-mono bg-muted px-1 py-0.5 rounded">npm run dev</code>)</li>
            <li>Ensure CORS is enabled for localhost</li>
            <li>Enter the manifest URL above</li>
            <li>Click "Load Plugin" to install</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
