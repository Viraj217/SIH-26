import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string | number | ReactNode;
  highlight?: boolean;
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

export default function MetricCard({
  label,
  value,
  highlight = false,
  color = 'neutral',
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col p-4 rounded-lg border',
        highlight ? 'bg-surface-elevated border-border-default' : 'bg-surface-panel border-border-subtle',
        className
      )}
    >
      <div className={cn('text-2xl font-semibold tracking-tight mb-1', colorStyles[color])}>
        {value}
      </div>
      <div className="text-xs text-text-muted uppercase tracking-wider">{label}</div>
    </div>
  );
}
