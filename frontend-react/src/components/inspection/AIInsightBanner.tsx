import { cn } from '@/lib/utils';
import { AlertTriangle, Info, Sparkles, CheckCircle2 } from 'lucide-react';

type InsightType = 'info' | 'warning' | 'critical' | 'success';

interface AIInsightBannerProps {
  type?: InsightType;
  title: string;
  message?: string;
  className?: string;
}

const styles: Record<InsightType, { bg: string; border: string; icon: string; IconComponent: any }> = {
  info: {
    bg: 'bg-accent-blue/10',
    border: 'border-accent-blue/20',
    icon: 'text-accent-blue',
    IconComponent: Sparkles,
  },
  warning: {
    bg: 'bg-warning/10',
    border: 'border-warning/20',
    icon: 'text-warning',
    IconComponent: AlertTriangle,
  },
  critical: {
    bg: 'bg-critical/10',
    border: 'border-critical/20',
    icon: 'text-critical',
    IconComponent: Info,
  },
  success: {
    bg: 'bg-success/10',
    border: 'border-success/20',
    icon: 'text-success',
    IconComponent: CheckCircle2,
  }
};

export default function AIInsightBanner({
  type = 'info',
  title,
  message,
  className,
}: AIInsightBannerProps) {
  const { bg, border, icon, IconComponent } = styles[type];

  return (
    <div className={cn('flex items-start gap-3 p-4 rounded-lg border', bg, border, className)}>
      <IconComponent className={cn('w-5 h-5 mt-0.5 flex-shrink-0', icon)} />
      <div>
        <h4 className="text-sm font-medium text-text-primary">{title}</h4>
        {message && <p className="text-sm text-text-secondary mt-1">{message}</p>}
      </div>
    </div>
  );
}
