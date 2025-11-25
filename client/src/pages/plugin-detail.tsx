import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { SecurityBadge } from "@/components/security-badge";
import { StatusBadge } from "@/components/status-badge";
import { PermissionTable } from "@/components/permission-table";
import { ManifestViewer } from "@/components/manifest-viewer";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Download, Users, Calendar, Package as PackageIcon } from "lucide-react";
import { Link } from "wouter";
import type { PluginManifest } from "@shared/schema";

export default function PluginDetail() {
  const { name } = useParams<{ name: string }>();
  const { toast } = useToast();

  const { data: plugin, isLoading, error } = useQuery<{
    manifest: PluginManifest;
    enabled: boolean;
    installedAt?: string;
    isInstalled: boolean;
  }>({
    queryKey: ["/api/plugins", name],
  });

  const installMutation = useMutation({
    mutationFn: async (manifest: PluginManifest) => {
      return await apiRequest("POST", "/api/plugins/install", { manifest });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins", name] });
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      toast({ title: "Plugin installed successfully" });
    },
    onError: () => {
      toast({ title: "Failed to install plugin", variant: "destructive" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const endpoint = enabled ? "disable" : "enable";
      return await apiRequest("POST", `/api/plugins/${id}/${endpoint}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins", name] });
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      toast({ title: "Plugin status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update plugin", variant: "destructive" });
    },
  });

  const uninstallMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/plugins/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      toast({ title: "Plugin uninstalled successfully" });
    },
    onError: () => {
      toast({ title: "Failed to uninstall plugin", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48" />
            <Skeleton className="h-96" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !plugin) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Alert variant="destructive">
          <AlertDescription>Plugin not found or failed to load.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const { manifest, enabled, installedAt, isInstalled } = plugin;
  const securityStatus = manifest.signedBy ? "verified" : "unsigned";

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Button variant="ghost" size="sm" className="mb-4" asChild data-testid="button-back">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Registry
            </Link>
          </Button>

          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex items-center justify-center w-24 h-24 rounded-md bg-muted flex-shrink-0">
              <PackageIcon className="w-12 h-12 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <div className="flex items-start gap-3 mb-3">
                <h1 className="text-3xl font-semibold text-foreground">
                  {manifest.displayName}
                </h1>
                <SecurityBadge status={securityStatus} />
                {isInstalled && <StatusBadge status={enabled ? "enabled" : "disabled"} />}
              </div>
              <p className="text-sm text-muted-foreground mb-3 font-mono">
                {manifest.name}
              </p>
              <p className="text-base text-card-foreground mb-4">
                {manifest.description}
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  {manifest.author}
                </span>
                <span className="flex items-center gap-1.5">
                  <Download className="w-4 h-4" />
                  Version {manifest.version}
                </span>
                {installedAt && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    Installed {new Date(installedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none">
                  <p>{manifest.description}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Permissions</CardTitle>
                  <CardDescription>
                    This plugin requests the following permissions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PermissionTable permissions={manifest.permissions} readonly />
                </CardContent>
              </Card>

              <ManifestViewer manifest={manifest} />
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {isInstalled ? (
                    <>
                      <Button
                        variant={enabled ? "destructive" : "default"}
                        className="w-full"
                        onClick={() => toggleMutation.mutate({ id: manifest.name, enabled })}
                        disabled={toggleMutation.isPending}
                        data-testid="button-toggle-plugin"
                      >
                        {toggleMutation.isPending ? "Processing..." : enabled ? "Disable Plugin" : "Enable Plugin"}
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => uninstallMutation.mutate(manifest.name)}
                        disabled={uninstallMutation.isPending}
                        data-testid="button-uninstall"
                      >
                        {uninstallMutation.isPending ? "Uninstalling..." : "Uninstall"}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="default"
                      className="w-full"
                      onClick={() => installMutation.mutate(manifest)}
                      disabled={installMutation.isPending}
                      data-testid="button-install-detail"
                    >
                      {installMutation.isPending ? "Installing..." : "Install Plugin"}
                    </Button>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Metadata</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Version</p>
                    <Badge variant="secondary" className="font-mono">
                      {manifest.version}
                    </Badge>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Author</p>
                    <p className="text-sm">{manifest.author}</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Capabilities</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {manifest.capabilities.map((cap) => (
                        <Badge key={cap} variant="outline" className="text-xs">
                          {cap}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      Compatibility
                    </p>
                    <p className="text-xs font-mono">{manifest.compatibility.hostVersion}</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      Integrity Hash
                    </p>
                    <code className="text-xs font-mono bg-muted p-2 rounded block break-all">
                      {manifest.integrity}
                    </code>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
