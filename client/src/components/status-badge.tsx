import { Circle, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PluginStatus } from "@shared/schema";

interface StatusBadgeProps {
  status: PluginStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const configs = {
    enabled: {
      icon: CheckCircle2,
      label: "Enabled",
      className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
    },
    disabled: {
      icon: Circle,
      label: "Disabled",
      className: "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20",
    },
    loading: {
      icon: Loader2,
      label: "Loading",
      className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
      animate: true,
    },
    error: {
      icon: AlertCircle,
      label: "Error",
      className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    },
  };

  const config = configs[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="secondary"
      className={`${config.className} ${className} gap-1.5`}
      data-testid={`badge-status-${status}`}
    >
      <Icon className={`w-3 h-3 ${config.animate ? "animate-spin" : ""}`} />
      <span className="text-xs font-medium">{config.label}</span>
    </Badge>
  );
}
