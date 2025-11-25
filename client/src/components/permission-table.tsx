import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RiskBadge } from "./risk-badge";
import { Switch } from "@/components/ui/switch";
import { getPermissionRisk, type RiskLevel } from "@shared/schema";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

interface Permission {
  type: string;
  scope: string;
  risk: RiskLevel;
  enabled: boolean;
  description?: string;
}

interface PermissionTableProps {
  permissions: string[];
  onToggle?: (permission: string, enabled: boolean) => void;
  readonly?: boolean;
}

function parsePermission(perm: string): Permission {
  if (perm === "storage") {
    return {
      type: "Storage",
      scope: "Local storage access",
      risk: getPermissionRisk(perm),
      enabled: true,
      description: "Allows the plugin to read and write data to browser local storage",
    };
  }

  if (perm.startsWith("http:")) {
    const parts = perm.split(":");
    const method = parts[1]?.toUpperCase() || "GET";
    const path = parts.slice(2).join(":") || "*";
    return {
      type: "HTTP",
      scope: `${method} ${path}`,
      risk: getPermissionRisk(perm),
      enabled: true,
      description: `Allows ${method} requests to ${path}`,
    };
  }

  if (perm.startsWith("ui:mount:")) {
    const mountPoint = perm.split(":")[2] || "unknown";
    return {
      type: "UI Mount",
      scope: mountPoint,
      risk: getPermissionRisk(perm),
      enabled: true,
      description: `Allows mounting UI components in ${mountPoint}`,
    };
  }

  return {
    type: "Unknown",
    scope: perm,
    risk: "medium",
    enabled: true,
    description: "Unknown permission type",
  };
}

export function PermissionTable({ permissions, onToggle, readonly = false }: PermissionTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const parsedPermissions = permissions.map(parsePermission);

  const toggleRow = (index: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  return (
    <div className="border rounded-md border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-12"></TableHead>
            <TableHead className="font-semibold">Permission Type</TableHead>
            <TableHead className="font-semibold">Scope</TableHead>
            <TableHead className="font-semibold">Risk Level</TableHead>
            {!readonly && <TableHead className="font-semibold w-24 text-right">Status</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {parsedPermissions.map((perm, index) => {
            const isExpanded = expandedRows.has(index);
            return (
              <>
                <TableRow key={index} className="group" data-testid={`row-permission-${index}`}>
                  <TableCell>
                    <button
                      onClick={() => toggleRow(index)}
                      className="p-1 hover-elevate rounded"
                      data-testid={`button-expand-permission-${index}`}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="font-medium">
                    <Badge variant="outline">{perm.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                      {perm.scope}
                    </code>
                  </TableCell>
                  <TableCell>
                    <RiskBadge level={perm.risk} />
                  </TableCell>
                  {!readonly && (
                    <TableCell className="text-right">
                      <Switch
                        checked={perm.enabled}
                        onCheckedChange={(checked) => onToggle?.(permissions[index], checked)}
                        data-testid={`switch-permission-${index}`}
                      />
                    </TableCell>
                  )}
                </TableRow>
                {isExpanded && (
                  <TableRow key={`${index}-details`}>
                    <TableCell colSpan={readonly ? 4 : 5} className="bg-muted/30 py-3">
                      <div className="pl-8">
                        <p className="text-sm text-muted-foreground">
                          {perm.description || "No description available"}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
