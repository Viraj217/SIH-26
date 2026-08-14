import { cn } from '@/lib/utils';

type StatusType = 'compliant' | 'deficient' | 'warning' | 'review' | 'processing' | 'verified' | 'anomaly' | 'demo' | 'passed' | 'failed' | 'partial';

const variants: Record<StatusType, string> = {
  compliant:   'bg-success/10 text-success border-success/20',
  verified:    'bg-success/10 text-success border-success/20',
  passed:      'bg-success/10 text-success border-success/20',
  deficient:   'bg-critical/10 text-critical border-critical/20',
  failed:      'bg-critical/10 text-critical border-critical/20',
  anomaly:     'bg-critical/10 text-critical border-critical/20',
  warning:     'bg-warning/10 text-warning border-warning/20',
  partial:     'bg-warning/10 text-warning border-warning/20',
  review:      'bg-info/10 text-info border-info/20',
  processing:  'bg-accent-blue/10 text-accent-blue border-accent-blue/20',
  demo:        'bg-text-muted/10 text-text-muted border-border-default',
};

const dots: Record<StatusType, string> = {
  compliant:   'bg-success',
  verified:    'bg-success',
  passed:      'bg-success',
  deficient:   'bg-critical',
  failed:      'bg-critical',
  anomaly:     'bg-critical',
  warning:     'bg-warning',
  partial:     'bg-warning',
  review:      'bg-info',
  processing:  'bg-accent-blue animate-pulse',
  demo:        'bg-text-muted',
};

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
}

export default function StatusBadge({
  status,
  label,
  size = 'md',
  showDot = true,
  className,
}: StatusBadgeProps) {
  const text = label ?? status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-mono font-medium border rounded uppercase tracking-wide',
        size === 'sm' ? 'text-2xs px-1.5 py-0.5' : 'text-xs px-2 py-0.5',
        variants[status],
        className,
      )}
    >
      {showDot && (
        <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dots[status])} />
      )}
      {text}
    </span>
  );
}
