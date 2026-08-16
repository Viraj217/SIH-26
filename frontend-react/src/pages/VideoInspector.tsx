import { useState } from 'react';
import { runVideo, resolveImageUrl } from '@/services/api';
import type { VideoResponse } from '@/types/api';
import UploadZone from '@/components/ui/UploadZone';
import MetricCard from '@/components/ui/MetricCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { EmptyState, LoadingState, ErrorState } from '@/components/ui/States';
import { Video, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function VideoInspector() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<VideoResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await runVideo(file);
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to Video Inspector service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">EVC Video Forensic Inspector</h1>
        <p className="text-text-secondary mt-1 text-sm">Evaluates video duration compliance and applies 2D FFT frequency analysis to detect potential screen re-recording anomalies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="panel p-5">
            <h3 className="text-base font-semibold mb-4">Upload Evidence</h3>
            <UploadZone 
              id="video-upload"
              onFileSelect={setFile}
              selectedFile={file}
              isProcessing={loading}
              title="Upload EVC Walkthrough"
              description="MP4, MOV, AVI walkthrough clip"
              accept="video/*"
            />
            
            <button
              onClick={handleScan}
              disabled={!file || loading}
              className="w-full mt-4 bg-accent-blue hover:opacity-90 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
            >
              <ShieldAlert className="w-4 h-4" />
              {loading ? 'Performing FFT Moire Analysis...' : 'Run FFT Anti-Spoof Inspection'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          {loading && <LoadingState title="Sampling video frames & analyzing high-frequency spectrum..." />}
          {error && <ErrorState title="Error" description={error} />}
          {!loading && !error && !result && (
            <EmptyState 
              title="Awaiting Video" 
              description="Upload a video clip to test for Moire pattern screen-capture fraud." 
              icon={<Video className="w-12 h-12" />}
            />
          )}

          {result && !loading && !error && (
            <div className="space-y-6">
              <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-brand-navy">Forensic Audit Verdict</h3>
                  <p className="text-sm text-text-secondary mt-1">{result.aph_clause}</p>
                </div>
                <StatusBadge 
                  status={result.fraud_suspected ? 'anomaly' : (result.is_duration_valid ? 'compliant' : 'warning')} 
                  label={result.verdict}
                  size="md"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard 
                  label="Clip Duration" 
                  value={`${result.duration_minutes} min`} 
                  color={result.is_duration_valid ? 'green' : 'amber'} 
                />
                <MetricCard 
                  label="FFT Moire Score" 
                  value={`${result.moire_fraud_percentage}%`} 
                  color={result.fraud_suspected ? 'red' : 'green'}
                  highlight 
                />
                <MetricCard 
                  label="Sampled Frames" 
                  value={result.total_frames_analyzed} 
                />
                <MetricCard 
                  label="Spoofing Risk" 
                  value={result.fraud_suspected ? 'HIGH' : 'LOW'} 
                  color={result.fraud_suspected ? 'red' : 'green'}
                />
              </div>

              <div className={cn('bg-surface-panel border rounded-lg p-5 shadow-panel', result.fraud_suspected ? 'border-critical/20 bg-critical-dim' : 'border-success/20 bg-success-dim')}>
                <h4 className="text-xs font-semibold text-text-primary uppercase tracking-widest mb-2 flex items-center gap-2">
                  <ShieldAlert className={cn("w-4 h-4", result.fraud_suspected ? "text-critical" : "text-success")} />
                  Evaluator Recommendation
                </h4>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {result.recommendation}
                </p>
              </div>

              {result.keyframe_previews && result.keyframe_previews.length > 0 && (
                <div className="panel p-5">
                  <h4 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-4">Sampled EVC Keyframes</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {result.keyframe_previews.map((url, i) => (
                      <div key={i} className="aspect-video bg-surface-base rounded overflow-hidden border border-border-default">
                        <img 
                          src={resolveImageUrl(url)} 
                          alt={`Keyframe ${i+1}`} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
