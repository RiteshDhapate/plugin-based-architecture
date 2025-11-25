import { Package, Download, Users, Star } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SecurityBadge } from "./security-badge";
import { StatusBadge } from "./status-badge";
import type { PluginManifest } from "@shared/schema";
import { Link } from "wouter";

interface PluginCardProps {
  manifest: PluginManifest;
  enabled?: boolean;
  installCount?: number;
  rating?: number;
  onInstall?: () => void;
  isInstalled?: boolean;
}

export function PluginCard({
  manifest,
  enabled = false,
  installCount = 0,
  rating = 0,
  onInstall,
  isInstalled = false,
}: PluginCardProps) {
  const securityStatus = manifest.signedBy ? "verified" : "unsigned";
  const permissionCount = manifest.permissions.length;
  const visiblePermissions = manifest.permissions.slice(0, 3);

  return (
    <Card className="hover-elevate group transition-all duration-200" data-testid={`card-plugin-${manifest.name}`}>
      <CardHeader className="gap-4 space-y-0 pb-4">
        <div className="flex items-start gap-4">
          <div className="flex items-center justify-center w-16 h-16 rounded-md bg-muted flex-shrink-0">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-base font-semibold text-card-foreground truncate">
                {manifest.displayName}
              </h3>
              <SecurityBadge status={securityStatus} />
            </div>
            <p className="text-xs text-muted-foreground mb-2 font-mono">
              {manifest.name}
            </p>
            <p className="text-sm text-card-foreground line-clamp-2">
              {manifest.description}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="font-mono text-xs">
            v{manifest.version}
          </Badge>
          <span className="flex items-center gap-1">
            <Download className="w-3 h-3" />
            {installCount.toLocaleString()}
          </span>
          {rating > 0 && (
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-current text-yellow-500" />
              {rating.toFixed(1)}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {manifest.author}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Permissions</span>
            <span className="text-xs text-muted-foreground">{permissionCount} total</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {visiblePermissions.map((perm, idx) => (
              <Badge key={idx} variant="outline" className="text-xs font-mono">
                {perm.length > 20 ? `${perm.substring(0, 20)}...` : perm}
              </Badge>
            ))}
            {permissionCount > 3 && (
              <Badge variant="outline" className="text-xs">
                +{permissionCount - 3} more
              </Badge>
            )}
          </div>
        </div>

        {isInstalled && (
          <div>
            <StatusBadge status={enabled ? "enabled" : "disabled"} />
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-2">
        {isInstalled ? (
          <Button variant="outline" className="flex-1" asChild data-testid={`button-manage-${manifest.name}`}>
            <Link href={`/plugin/${manifest.name}`}>Manage</Link>
          </Button>
        ) : (
          <Button
            variant="default"
            className="flex-1"
            onClick={onInstall}
            data-testid={`button-install-${manifest.name}`}
          >
            Install Plugin
          </Button>
        )}
        <Button variant="outline" asChild data-testid={`button-details-${manifest.name}`}>
          <Link href={`/plugin/${manifest.name}`}>Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
