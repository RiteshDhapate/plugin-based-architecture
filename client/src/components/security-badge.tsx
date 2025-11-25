import { ShieldCheck, ShieldAlert, Shield, ShieldX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SecurityStatus } from "@shared/schema";

interface SecurityBadgeProps {
  status: SecurityStatus;
  className?: string;
}

export function SecurityBadge({ status, className }: SecurityBadgeProps) {
  const configs = {
    verified: {
      icon: ShieldCheck,
      label: "Verified",
      variant: "default" as const,
      className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
    },
    signed: {
      icon: ShieldCheck,
      label: "Signed",
      variant: "secondary" as const,
      className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    },
    unsigned: {
      icon: Shield,
      label: "Unsigned",
      variant: "secondary" as const,
      className: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
    },
    invalid: {
      icon: ShieldX,
      label: "Invalid",
      variant: "destructive" as const,
      className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    },
  };

  const config = configs[status];
  const Icon = config.icon;

  return (
    <Badge
      variant={config.variant}
      className={`${config.className} ${className} gap-1.5`}
      data-testid={`badge-security-${status}`}
    >
      <Icon className="w-3 h-3" />
      <span className="text-xs font-medium">{config.label}</span>
    </Badge>
  );
}
