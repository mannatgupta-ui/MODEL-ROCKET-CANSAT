import { cn } from '@/lib/utils';
import { Sparkline } from './Sparkline';
import { LucideIcon } from 'lucide-react';

interface TelemetryTileProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: LucideIcon;
  sparklineData?: number[];
  color?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  alert?: boolean;
}

export function TelemetryTile({
  label,
  value,
  unit,
  icon: Icon,
  sparklineData,
  color = 'hsl(var(--primary))',
  className,
  size = 'md',
  alert = false,
}: TelemetryTileProps) {
  const sizeClasses = {
    sm: 'p-2',
    md: 'p-2.5',
    lg: 'p-3',
  };

  const valueSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <div
      className={cn(
        'bg-card rounded-lg border border-border relative overflow-hidden transition-all duration-200',
        sizeClasses[size],
        alert && 'border-destructive/50 bg-destructive/10',
        className
      )}
      style={{
        borderColor: color ? `${color}30` : undefined,
      }}
    >
      {/* Color accent line */}
      {color && (
        <div
          className="absolute top-0 left-0 right-0 h-0.5"
          style={{ backgroundColor: color }}
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            {Icon && (
              <Icon
                className="h-3 w-3 flex-shrink-0"
                style={{ color: alert ? 'hsl(var(--destructive))' : color }}
              />
            )}
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider truncate">
              {label}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span
              className={cn(
                'font-mono font-bold truncate',
                valueSizeClasses[size],
                alert && 'text-destructive'
              )}
              style={{ color: !alert ? color : undefined }}
            >
              {typeof value === 'number' ? value.toFixed(2) : value}
            </span>
            {unit && (
              <span className="text-[10px] text-muted-foreground">
                {unit}
              </span>
            )}
          </div>
        </div>

        {/* Sparkline */}
        {sparklineData && sparklineData.length > 1 && (
          <div className="w-10 h-5 flex-shrink-0">
            <Sparkline 
              data={sparklineData} 
              color={alert ? 'hsl(var(--destructive))' : color}
              width={40}
              height={20}
            />
          </div>
        )}
      </div>
    </div>
  );
}
