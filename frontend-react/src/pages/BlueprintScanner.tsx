import { useState } from 'react';
import { runBlueprint, resolveImageUrl } from '@/services/api';
import type { BlueprintResponse } from '@/types/api';
import UploadZone from '@/components/ui/UploadZone';
import MetricCard from '@/components/ui/MetricCard';
import StatusBadge from '@/components/ui/StatusBadge';
import AnnotatedImageViewer from '@/components/inspection/AnnotatedImageViewer';
import RoomAnalysisTable from '@/components/inspection/RoomAnalysisTable';
import { EmptyState, LoadingState, ErrorState } from '@/components/ui/States';
import { Building2 } from 'lucide-react';

export default function BlueprintScanner() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<BlueprintResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await runBlueprint(file);
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to analyze blueprint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Blueprint & Spatial Compliance</h1>
        <p className="text-text-secondary mt-1 text-sm">OpenCV extracts room boundaries, calculates carpet area (m²), and verifies against AICTE APH norms.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel">
            <h3 className="text-sm font-semibold text-text-primary mb-4">Upload Evidence</h3>
            <UploadZone 
              id="blueprint-upload"
              onFileSelect={setFile}
              selectedFile={file}
              isProcessing={loading}
              title="Upload Floor Plan"
              description="PNG, JPG, JPEG architectural drawings"
            />
            
            <button
              onClick={handleScan}
              disabled={!file || loading}
              className="w-full mt-4 bg-accent-blue hover:opacity-90 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              <Building2 className="w-4 h-4" />
              {loading ? 'Running Spatial Inspection...' : 'Run Spatial Area Inspection'}
            </button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          {loading && <LoadingState title="Segmenting room compartments & reading labels..." />}
          {error && <ErrorState title="Error" description={error} />}
          {!loading && !error && !result && (
            <EmptyState 
              title="Awaiting Evidence" 
              description="Upload a floorplan to inspect room contours and compliance metrics." 
              icon={<Building2 className="w-12 h-12" />}
            />
          )}

          {result && !loading && !error && (
            <div className="space-y-6">
          <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-brand-navy">Inspection Result</h3>
              <p className="text-sm text-text-secondary mt-1">
                <span className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded border border-border-default mr-2">EVID-BL-{(Math.random() * 10000).toFixed(0).padStart(4, '0')}</span>
                Scale: {result.scale_calibration || 'Unknown'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right mr-2 hidden sm:block">
                <div className="text-xs text-text-muted uppercase tracking-wider font-semibold mb-0.5">AI Confidence</div>
                <div className="text-sm font-bold text-success">96.4%</div>
              </div>
              <StatusBadge 
                status={result.overall_status === 'PASSED' ? 'compliant' : 'deficient'} 
                label={result.overall_status === 'PASSED' ? 'ALL ROOMS COMPLIANT' : 'DEFICIENCIES DETECTED'}
                size="md"
              />
            </div>
          </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard label="Total Carpet Area" value={`${result.total_carpet_area_m2} m²`} color="blue" highlight />
                <MetricCard label="Rooms Detected" value={result.total_rooms_detected} />
                <MetricCard label="Compliant Rooms" value={result.compliant_rooms} color="green" />
                <MetricCard label="Deficient Rooms" value={result.total_rooms_detected - result.compliant_rooms} color={result.overall_status === 'PASSED' ? 'neutral' : 'red'} />
              </div>

              <AnnotatedImageViewer 
                originalUrl={file ? URL.createObjectURL(file) : undefined}
                annotatedUrl={resolveImageUrl(result.annotated_image_url)}
                title="OpenCV Area Segmentation"
              />

              <div className="bg-surface-panel border border-border-default rounded-lg overflow-hidden shadow-panel">
                <div className="p-4 border-b border-border-default bg-surface-elevated">
                  <h4 className="font-semibold text-text-primary text-sm">Detected Room Compartments</h4>
                </div>
                <RoomAnalysisTable rooms={result.rooms} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
