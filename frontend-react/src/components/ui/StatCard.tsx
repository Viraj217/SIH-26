import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  color?: 'blue' | 'green' | 'amber' | 'red' | 'neutral';
  className?: string;
}

const colorStyles = {
  blue: 'text-accent-blue',
  green: 'text-success',
  amber: 'text-warning',
  red: 'text-critical',
  neutral: 'text-text-primary',
};

export default function StatCard({
  title,
  value,
  icon,
  trend,
  trendDirection = 'neutral',
  color = 'neutral',
  className,
}: StatCardProps) {
  return (
    <div className={cn('panel p-5 flex flex-col', className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
        {icon && <div className="text-text-muted/50">{icon}</div>}
      </div>
      
      <div className="flex items-baseline gap-2 mt-auto">
        <div className={cn('text-3xl font-semibold tracking-tight', colorStyles[color])}>
          {value}
        </div>
        {trend && (
          <div
            className={cn(
              'text-xs font-medium px-1.5 py-0.5 rounded flex items-center',
              trendDirection === 'up' && 'text-success bg-success/10',
              trendDirection === 'down' && 'text-critical bg-critical/10',
              trendDirection === 'neutral' && 'text-text-muted bg-surface-elevated'
            )}
          >
            {trendDirection === 'up' && '↑ '}
            {trendDirection === 'down' && '↓ '}
            {trend}
          </div>
        )}
      </div>
    </div>
  );
}
