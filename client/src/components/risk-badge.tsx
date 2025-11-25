import { AlertTriangle, Info, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { RiskLevel } from "@shared/schema";

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const configs = {
    high: {
      icon: AlertTriangle,
      label: "High Risk",
      className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    },
    medium: {
      icon: ShieldAlert,
      label: "Medium Risk",
      className: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
    },
    low: {
      icon: Info,
      label: "Low Risk",
      className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    },
  };

  const config = configs[level];
  const Icon = config.icon;

  return (
    <Badge
      variant="secondary"
      className={`${config.className} ${className} gap-1.5`}
      data-testid={`badge-risk-${level}`}
    >
      <Icon className="w-3 h-3" />
      <span className="text-xs font-medium">{config.label}</span>
    </Badge>
  );
}
