import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { FileSearch, Loader2, ServerCrash } from 'lucide-react';

interface StateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon = <FileSearch className="w-10 h-10" />,
  className,
}: StateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center p-12 text-center h-full min-h-[300px] border border-dashed border-border-default rounded-lg', className)}>
      <div className="text-text-muted/40 mb-4">{icon}</div>
      <h3 className="text-lg font-medium text-text-primary mb-2">{title}</h3>
      {description && <p className="text-sm text-text-muted max-w-sm">{description}</p>}
    </div>
  );
}

export function LoadingState({
  title = 'Processing...',
  description,
  className,
}: StateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center p-12 text-center h-full min-h-[300px] bg-surface-panel border border-border-default rounded-lg shadow-panel', className)}>
      <Loader2 className="w-10 h-10 text-accent-blue animate-spin mb-4" />
      <h3 className="text-lg font-medium text-text-primary mb-2">{title}</h3>
      {description && <p className="text-sm text-text-muted max-w-sm">{description}</p>}
    </div>
  );
}

export function ErrorState({
  title = 'Analysis Failed',
  description = 'An error occurred while communicating with the AICTE CV Engine.',
  className,
}: StateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center p-12 text-center h-full min-h-[300px] bg-critical/5 rounded-lg border border-critical/20', className)}>
      <ServerCrash className="w-10 h-10 text-critical mb-4" />
      <h3 className="text-lg font-medium text-text-primary mb-2">{title}</h3>
      {description && <p className="text-sm text-critical/80 max-w-md">{description}</p>}
    </div>
  );
}
