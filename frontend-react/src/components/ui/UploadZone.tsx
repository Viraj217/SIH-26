import { useState, useRef } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { Upload, File as FileIcon, X } from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';
import StatusBadge from './StatusBadge';

interface UploadZoneProps {
  id: string;
  title?: string;
  description?: string;
  accept?: string;
  onFileSelect: (file: File | null) => void;
  selectedFile?: File | null;
  isProcessing?: boolean;
}

export default function UploadZone({
  id,
  title = 'Upload File',
  description = 'Drag and drop or browse',
  accept = 'image/*',
  onFileSelect,
  selectedFile,
  isProcessing = false,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleClear = () => {
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div
          className={cn(
            'border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center transition-all cursor-pointer',
            isDragging
              ? 'border-accent-blue bg-accent-blue/5'
              : 'border-border-strong bg-surface-panel hover:border-accent-blue/50 hover:bg-surface-hover',
            isProcessing && 'opacity-50 pointer-events-none'
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            id={id}
            type="file"
            accept={accept}
            className="hidden"
            ref={fileInputRef}
            onChange={handleChange}
            disabled={isProcessing}
          />
          <div className="w-12 h-12 bg-surface-elevated rounded-full flex items-center justify-center mb-4">
            <Upload className={cn("w-6 h-6", isDragging ? "text-accent-blue" : "text-text-muted")} />
          </div>
          <h4 className="text-text-primary font-medium mb-1">{title}</h4>
          <p className="text-text-muted text-sm text-center max-w-xs">{description}</p>
        </div>
      ) : (
        <div className="border border-border-default bg-surface-panel rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-accent-blue/10 text-accent-blue rounded flex items-center justify-center flex-shrink-0">
              <FileIcon className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-text-primary truncate" title={selectedFile.name}>
                {selectedFile.name}
              </p>
              <p className="text-xs text-text-muted">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isProcessing && <StatusBadge status="processing" size="sm" />}
            <button
              type="button"
              onClick={handleClear}
              disabled={isProcessing}
              className="p-1.5 text-text-muted hover:text-critical rounded-md transition-colors disabled:opacity-50"
              title="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
