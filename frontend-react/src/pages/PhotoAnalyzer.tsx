import { useState } from 'react';
import { runPhoto, resolveImageUrl } from '@/services/api';
import type { PhotoResponse } from '@/types/api';
import UploadZone from '@/components/ui/UploadZone';
import MetricCard from '@/components/ui/MetricCard';
import StatusBadge from '@/components/ui/StatusBadge';
import AnnotatedImageViewer from '@/components/inspection/AnnotatedImageViewer';
import { EmptyState, LoadingState, ErrorState } from '@/components/ui/States';
import { Camera } from 'lucide-react';

export default function PhotoAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [roomType, setRoomType] = useState('Computer Laboratory');
  const [result, setResult] = useState<PhotoResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await runPhoto(file, roomType);
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to YOLOv8 service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary">Photo Asset & Hardware Detector</h1>
        <p className="text-text-secondary mt-1">Uses YOLOv8 object detection to count active computer monitors, projectors, and seating capacity to satisfy Annexure-4 norms.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="panel p-5">
            <h3 className="text-base font-semibold mb-4">Upload Evidence</h3>
            
            <div className="mb-5">
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Room Classification</label>
              <select 
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full bg-surface-base border border-border-default rounded-md px-3 py-2 text-sm text-text-primary focus:border-accent-blue focus:outline-none"
              >
                <option value="Computer Laboratory">Computer Laboratory (Min 20 PCs Norm)</option>
                <option value="Smart Classroom">Smart Classroom (Min 1 Smart Board Norm)</option>
              </select>
            </div>

            <UploadZone 
              id="photo-upload"
              onFileSelect={setFile}
              selectedFile={file}
              isProcessing={loading}
              title="Upload Room Photo"
              description="JPG, PNG showing laboratory or classroom"
            />
            
            <button
              onClick={handleScan}
              disabled={!file || loading}
              className="w-full mt-4 bg-accent-blue hover:bg-accent-blue-dim text-white font-medium py-2.5 rounded-md transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              {loading ? 'Running YOLOv8 Inference...' : 'Run Hardware Detection'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          {loading && <LoadingState title="Detecting monitors, laptops, smart boards, and seating units..." />}
          {error && <ErrorState description={error} />}
          {!loading && !error && !result && (
            <EmptyState 
              title="Awaiting Photograph" 
              description="Upload a lab/classroom photo to detect computing units and smartboards." 
              icon={<Camera className="w-12 h-12" />}
            />
          )}

          {result && !loading && !error && (
            <div className="space-y-6">
              <div className="panel p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-text-primary">{result.room_type} — Hardware & Asset Audit</h3>
                  <p className="text-sm text-text-secondary mt-1">{result.aph_norm_reference}</p>
                </div>
                {result.status === 'INVALID_PHOTO' ? (
                  <StatusBadge status="warning" label="INVALID PHOTO" size="md" />
                ) : (
                  <StatusBadge 
                    status={result.is_compliant ? 'compliant' : 'deficient'} 
                    label={result.is_compliant ? 'HARDWARE COMPLIANT' : 'DEFICIENT HARDWARE'}
                    size="md"
                  />
                )}
              </div>

              {result.annotated_image_url && (
                <AnnotatedImageViewer 
                  originalUrl={file ? URL.createObjectURL(file) : undefined}
                  annotatedUrl={resolveImageUrl(result.annotated_image_url)}
                  title="YOLOv8 Detection Overlay"
                />
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <MetricCard 
                  label="PCs Detected" 
                  value={
                    <span>
                      {result.detected_pcs_count}
                      {result.interpolated_pcs ? <span className="text-sm font-normal text-text-muted ml-2">({result.interpolated_pcs} inferred)</span> : null}
                    </span>
                  } 
                  color={result.is_compliant ? 'green' : 'amber'} 
                  highlight 
                />
                <MetricCard label="Min Required (AICTE)" value={result.required_pcs_min} />
                <MetricCard label="Seating Capacity" value={result.seating_capacity_estimate} color="blue" />
                <MetricCard label="Projectors" value={result.detected_projectors} color="blue" />
                <MetricCard label="Whiteboard" value={result.whiteboard_detected ? 'Yes' : 'No'} color={result.whiteboard_detected ? 'green' : 'neutral'} />
                <MetricCard label="Compliance" value={result.is_compliant ? 'Passed' : 'Deficient'} color={result.is_compliant ? 'green' : 'amber'} />
              </div>

              {result.workstations && (
                <div className="panel p-5">
                  <h4 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-4">Workstation Clustering Analysis</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <MetricCard label="Complete (Monitor+KB+Chair)" value={result.workstations.complete} color="green" />
                    <MetricCard label="Partial (Missing Peripherals)" value={result.workstations.partial} color="amber" />
                    <MetricCard label="Monitor Only" value={result.workstations.monitor_only} color="neutral" />
                    <MetricCard label="Total Workstations" value={result.workstations.total} color="blue" highlight />
                  </div>
                </div>
              )}

              <div className="panel p-4 bg-surface-elevated text-sm border-border-default">
                <div className="mb-2"><strong className="text-text-primary">Detection Strategy:</strong> <span className="text-text-secondary">{result.detection_strategy || 'YOLO'}</span></div>
                <div><strong className="text-text-primary">Summary:</strong> <span className="text-text-secondary">{result.evaluation_notes}</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
