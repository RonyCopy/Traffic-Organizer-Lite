import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: "up" | "down" | "neutral";
  className?: string;
  description?: string;
}

export function StatCard({ label, value, icon, className, description }: StatCardProps) {
  return (
    <div className={cn("glass-card rounded-2xl p-6 relative overflow-hidden group transition-all duration-300 hover:border-primary/20", className)}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-muted-foreground font-mono uppercase tracking-wider">
          {label}
        </h3>
        {icon && <div className="text-primary/50 group-hover:text-primary transition-colors">{icon}</div>}
      </div>
      
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-foreground">
          {value}
        </span>
      </div>
      
      {description && (
        <p className="mt-2 text-xs text-muted-foreground/80">
          {description}
        </p>
      )}

      {/* Background decoration */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
    </div>
  );
}
