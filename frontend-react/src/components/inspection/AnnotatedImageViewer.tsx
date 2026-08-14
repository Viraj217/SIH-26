import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Image as ImageIcon, Sparkles } from 'lucide-react';

interface AnnotatedImageViewerProps {
  originalUrl?: string;
  annotatedUrl: string;
  title?: string;
  description?: string;
  className?: string;
}

export default function AnnotatedImageViewer({
  originalUrl,
  annotatedUrl,
  title = 'AI Analysis Overlay',
  description = 'OpenCV/YOLOv8 Detection Bounding Boxes',
  className,
}: AnnotatedImageViewerProps) {
  const [view, setView] = useState<'annotated' | 'original'>('annotated');

  return (
    <div className={cn('panel overflow-hidden flex flex-col', className)}>
      <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-surface-panel">
        <div>
          <h4 className="font-medium text-text-primary text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-cyan" />
            {title}
          </h4>
          <p className="text-xs text-text-muted mt-0.5">{description}</p>
        </div>
        
        {originalUrl && (
          <div className="flex bg-surface-elevated rounded-md p-1 border border-border-default">
            <button
              onClick={() => setView('original')}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5',
                view === 'original' ? 'bg-surface-panel text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
              )}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Original
            </button>
            <button
              onClick={() => setView('annotated')}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5',
                view === 'annotated' ? 'bg-accent-blue/20 text-accent-blue shadow-sm' : 'text-text-muted hover:text-text-primary'
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Annotated
            </button>
          </div>
        )}
      </div>

      <div className="bg-black/50 flex-1 relative min-h-[300px] flex items-center justify-center p-4">
        {view === 'original' && originalUrl ? (
          <img 
            src={originalUrl} 
            alt="Original Upload" 
            className="max-w-full max-h-[600px] object-contain rounded border border-border-strong"
          />
        ) : (
          <img 
            src={annotatedUrl} 
            alt="AI Annotated Output" 
            className="max-w-full max-h-[600px] object-contain rounded border border-border-strong shadow-glow-cyan"
          />
        )}
      </div>
    </div>
  );
}
