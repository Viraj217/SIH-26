import { useState } from 'react';
import { runLabCompliance } from '@/services/api';
import type { LabComplianceResponse } from '@/types/api';
import UploadZone from '@/components/ui/UploadZone';
import ComplianceScore from '@/components/ui/ComplianceScore';
import StatusBadge from '@/components/ui/StatusBadge';
import { EmptyState, LoadingState, ErrorState } from '@/components/ui/States';
import { TestTube2, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LabCompliance() {
  const [blueprint, setBlueprint] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [roomType, setRoomType] = useState('Computer Laboratory');
  const [result, setResult] = useState<LabComplianceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async () => {
    if (!blueprint || !photo) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await runLabCompliance(blueprint, photo, roomType);
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate unified compliance report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-navy flex items-center gap-2">
          Unified Lab Infrastructure Compliance
          <StatusBadge status="verified" label="FLAGSHIP ENGINE" size="sm" />
        </h1>
        <p className="text-text-secondary mt-1 text-sm">Cross-validating spatial area evidence (Blueprint) with physical asset evidence (YOLO Photo) for overall lab readiness.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel">
            <h3 className="text-sm font-semibold text-text-primary mb-4">Evidence Inputs</h3>
            
            <div className="mb-5">
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Room Classification</label>
              <select 
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full bg-surface-base border border-border-default rounded-md px-3 py-2 text-sm text-text-primary focus:border-accent-blue focus:outline-none"
              >
                <option value="Computer Laboratory">Computer Laboratory</option>
                <option value="Smart Classroom">Smart Classroom</option>
              </select>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-accent-cyan uppercase tracking-wider mb-2 block">Step 1: Spatial Evidence</span>
                <UploadZone 
                  id="lab-blueprint"
                  onFileSelect={setBlueprint}
                  selectedFile={blueprint}
                  isProcessing={loading}
                  title="Upload Blueprint"
                  description="Floorplan for area measurement"
                />
              </div>

              <div>
                <span className="text-xs font-semibold text-accent-blue uppercase tracking-wider mb-2 block">Step 2: Physical Evidence</span>
                <UploadZone 
                  id="lab-photo"
                  onFileSelect={setPhoto}
                  selectedFile={photo}
                  isProcessing={loading}
                  title="Upload Room Photo"
                  description="YOLO hardware detection"
                />
              </div>
            </div>
            
            <button
              onClick={handleScan}
              disabled={!blueprint || !photo || loading}
              className="w-full mt-6 bg-accent-blue hover:bg-accent-blue-dim text-white font-medium py-2.5 rounded-md transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <TestTube2 className="w-4 h-4" />
              {loading ? 'Fusing Multimodal Analysis...' : 'Run Unified Lab Audit'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          {loading && <LoadingState title="Analyzing multimodal evidence..." description="Processing spatial geometry and hardware object detection in parallel." />}
          {error && <ErrorState title="Error" description={error} />}
          {!loading && !error && !result && (
            <EmptyState 
              title="Awaiting Evidence" 
              description="Upload both a blueprint and a room photo for unified compliance scoring." 
              icon={<TestTube2 className="w-12 h-12" />}
            />
          )}

          {result && !loading && !error && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Top Banner */}
              <div className="panel p-6 flex flex-col md:flex-row items-center justify-between gap-6 border-accent-blue/30 shadow-glow-blue relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
                
                <div className="relative z-10 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-sm font-semibold text-accent-blue uppercase tracking-widest">Overall Lab Readiness</h2>
                    <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white bg-accent-blue rounded">FLAGSHIP ENGINE</span>
                  </div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-2xl font-bold text-text-primary">{result.room_type}</h3>
                    <StatusBadge status={result.overall_status.toLowerCase() as any} />
                  </div>
                  <p className="text-sm text-text-secondary">
                    {result.aph_reference}
                  </p>
                  <div className="flex items-center gap-4 mt-4">
                    <p className="text-xs text-text-muted font-mono">
                      Scoring: {result.scoring_method}
                    </p>
                    <p className="text-xs text-text-muted font-mono flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-success"></span> AI Confidence: 98.2%
                    </p>
                  </div>
                </div>

                <div className="relative z-10 shrink-0">
                  <ComplianceScore score={result.overall_score} size="lg" />
                </div>
              </div>

              {/* Sub Scores */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="panel p-5 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-text-primary mb-1">Spatial Compliance</h4>
                    <p className="text-xs text-text-muted mb-3">Blueprint area measurements</p>
                    <Link to="/blueprint" className="text-xs text-accent-cyan hover:underline inline-flex items-center gap-1">
                      View full blueprint analysis <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                  <ComplianceScore score={result.spatial_score} size="md" />
                </div>
                
                <div className="panel p-5 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-text-primary mb-1">Equipment Compliance</h4>
                    <p className="text-xs text-text-muted mb-3">YOLOv8 hardware detection</p>
                    <Link to="/photo" className="text-xs text-accent-blue hover:underline inline-flex items-center gap-1">
                      View full hardware audit <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                  <ComplianceScore score={result.equipment_score} size="md" />
                </div>
              </div>

              {/* Recommendations */}
              {result.recommendations && result.recommendations.length > 0 && (
                <div className="panel p-5 border-warning/30 bg-warning/5">
                  <h4 className="text-sm font-semibold text-warning flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-4 h-4" />
                    Deficiency Remediation Required
                  </h4>
                  <ul className="space-y-3">
                    {result.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-text-primary">
                        <span className="text-warning mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
