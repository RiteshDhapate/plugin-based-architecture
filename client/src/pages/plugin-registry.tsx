import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PluginCard } from "@/components/plugin-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, Package } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { PluginManifest } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function PluginRegistry() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const { toast } = useToast();

  const { data: plugins, isLoading, error } = useQuery<PluginManifest[]>({
    queryKey: ["/api/plugins/registry"],
  });

  const installMutation = useMutation({
    mutationFn: async (manifest: PluginManifest) => {
      return await apiRequest("POST", "/api/plugins/install", { manifest });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plugins/installed"] });
      toast({
        title: "Plugin installed",
        description: "Plugin has been successfully installed",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Installation failed",
        description: error.message || "Failed to install plugin",
        variant: "destructive",
      });
    },
  });

  const filteredPlugins = plugins?.filter((plugin) => {
    const matchesSearch =
      plugin.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.name.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-border bg-background sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="mb-6">
            <h1 className="text-3xl font-semibold text-foreground mb-2">
              Plugin Registry
            </h1>
            <p className="text-sm text-muted-foreground">
              Browse and install plugins to extend your application
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search plugins..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-plugins"
              />
            </div>
            <div className="flex gap-2">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40" data-testid="select-category">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="widget">Widgets</SelectItem>
                  <SelectItem value="route">Routes</SelectItem>
                  <SelectItem value="toolbar">Toolbar</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40" data-testid="select-sort">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="recent">Recently Added</SelectItem>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-48 w-full" />
                </div>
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

          {!isLoading && !error && filteredPlugins && filteredPlugins.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Package className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No plugins found</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                {searchQuery
                  ? `No plugins match your search "${searchQuery}"`
                  : "No plugins available in the registry"}
              </p>
            </div>
          )}

          {!isLoading && !error && filteredPlugins && filteredPlugins.length > 0 && (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm text-muted-foreground">
                  Found {filteredPlugins.length} plugin{filteredPlugins.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPlugins.map((plugin) => (
                  <PluginCard
                    key={plugin.name}
                    manifest={plugin}
                    installCount={Math.floor(Math.random() * 10000)}
                    rating={4 + Math.random()}
                    onInstall={() => installMutation.mutate(plugin)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
