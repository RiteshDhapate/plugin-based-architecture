import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { SecurityBadge } from "@/components/security-badge";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Trash2, Power, PowerOff, RefreshCw } from "lucide-react";
import type { Plugin } from "@shared/schema";

export default function AdminPanel() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlugins, setSelectedPlugins] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: plugins, isLoading, error } = useQuery<Plugin[]>({
    queryKey: ["/api/plugins/installed"],
  });

  const bulkEnableMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return await apiRequest("POST", "/api/plugins/bulk/enable", { ids });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      setSelectedPlugins(new Set());
      toast({ title: "Plugins enabled successfully" });
    },
  });

  const bulkDisableMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return await apiRequest("POST", "/api/plugins/bulk/disable", { ids });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      setSelectedPlugins(new Set());
      toast({ title: "Plugins disabled successfully" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return await apiRequest("DELETE", "/api/plugins/bulk", { ids });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      setSelectedPlugins(new Set());
      toast({ title: "Plugins uninstalled successfully" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const endpoint = enabled ? "disable" : "enable";
      return await apiRequest("POST", `/api/plugins/${id}/${endpoint}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      toast({ title: "Plugin status updated" });
    },
  });

  const filteredPlugins = plugins?.filter((plugin) => {
    const manifest = plugin.manifest as any;
    return (
      manifest.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      manifest.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const togglePlugin = (id: string) => {
    const newSelected = new Set(selectedPlugins);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedPlugins(newSelected);
  };

  const toggleAll = () => {
    if (selectedPlugins.size === filteredPlugins?.length) {
      setSelectedPlugins(new Set());
    } else {
      setSelectedPlugins(new Set(filteredPlugins?.map((p) => p.id) || []));
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-semibold text-foreground mb-2">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">
            Advanced plugin management, security, and bulk operations
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-6 flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search plugins..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-admin"
              />
            </div>

            {selectedPlugins.size > 0 && (
              <div className="flex gap-2">
                <Badge variant="secondary" className="self-center">
                  {selectedPlugins.size} selected
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => bulkEnableMutation.mutate(Array.from(selectedPlugins))}
                  disabled={bulkEnableMutation.isPending}
                  data-testid="button-enable-selected"
                >
                  <Power className="w-4 h-4 mr-2" />
                  Enable
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => bulkDisableMutation.mutate(Array.from(selectedPlugins))}
                  disabled={bulkDisableMutation.isPending}
                  data-testid="button-disable-selected"
                >
                  <PowerOff className="w-4 h-4 mr-2" />
                  Disable
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => bulkDeleteMutation.mutate(Array.from(selectedPlugins))}
                  disabled={bulkDeleteMutation.isPending}
                  data-testid="button-delete-selected"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Uninstall
                </Button>
              </div>
            )}
          </div>

          {isLoading && (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                Failed to load plugins. Please try again later.
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !error && filteredPlugins && (
            <div className="border rounded-md border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-12">
                      <Checkbox
                        checked={
                          filteredPlugins.length > 0 &&
                          selectedPlugins.size === filteredPlugins.length
                        }
                        onCheckedChange={toggleAll}
                        data-testid="checkbox-select-all"
                      />
                    </TableHead>
                    <TableHead className="font-semibold">Plugin</TableHead>
                    <TableHead className="font-semibold">Version</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Security</TableHead>
                    <TableHead className="font-semibold">Permissions</TableHead>
                    <TableHead className="font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlugins.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No plugins found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPlugins.map((plugin) => {
                      const manifest = plugin.manifest as any;
                      const securityStatus = manifest.signedBy ? "verified" : "unsigned";
                      return (
                        <TableRow
                          key={plugin.id}
                          className="group"
                          data-testid={`row-plugin-${plugin.id}`}
                        >
                          <TableCell>
                            <Checkbox
                              checked={selectedPlugins.has(plugin.id)}
                              onCheckedChange={() => togglePlugin(plugin.id)}
                              data-testid={`checkbox-plugin-${plugin.id}`}
                            />
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{manifest.displayName}</p>
                              <p className="text-xs text-muted-foreground font-mono">
                                {manifest.name}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-mono text-xs">
                              v{manifest.version}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={plugin.enabled ? "enabled" : "disabled"} />
                          </TableCell>
                          <TableCell>
                            <SecurityBadge status={securityStatus} />
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {manifest.permissions.length} permission
                              {manifest.permissions.length !== 1 ? "s" : ""}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleMutation.mutate({ id: plugin.id, enabled: plugin.enabled })}
                                disabled={toggleMutation.isPending}
                                data-testid={`button-toggle-${plugin.id}`}
                              >
                                {plugin.enabled ? (
                                  <PowerOff className="w-4 h-4" />
                                ) : (
                                  <Power className="w-4 h-4" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-refresh-${plugin.id}`}
                              >
                                <RefreshCw className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
