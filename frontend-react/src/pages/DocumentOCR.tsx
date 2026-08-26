import { useState } from 'react';
import { runOCR, resolveImageUrl } from '@/services/api';
import type { OCRResponse } from '@/types/api';
import UploadZone from '@/components/ui/UploadZone';
import MetricCard from '@/components/ui/MetricCard';
import StatusBadge from '@/components/ui/StatusBadge';
import AnnotatedImageViewer from '@/components/inspection/AnnotatedImageViewer';
import { EmptyState, LoadingState, ErrorState } from '@/components/ui/States';
import { FileText, CheckCircle2 } from 'lucide-react';


export default function DocumentOCR() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<OCRResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await runOCR(file);
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to OCR service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Document Verification & OCR Audit</h1>
        <p className="text-text-secondary mt-1 text-sm">Performs blur detection, auto-deskew, denoise, and EasyOCR keyword extraction against AICTE requirements.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="panel p-5">
            <h3 className="text-base font-semibold mb-4">Upload Evidence</h3>
            <UploadZone 
              id="ocr-upload"
              onFileSelect={setFile}
              selectedFile={file}
              isProcessing={loading}
              title="Upload Scanned Document"
              description="PNG, JPG, PDF-images (Deed, NOC)"
            />
            
            <button
              onClick={handleScan}
              disabled={!file || loading}
              className="w-full mt-4 bg-accent-blue hover:opacity-90 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
            >
              <FileText className="w-4 h-4" />
              {loading ? 'Deskewing & Running OCR...' : 'Run OCR Verification'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          {loading && <LoadingState title="Enhancing contrast & extracting regulatory text..." />}
          {error && <ErrorState title="Error" description={error} />}
          {!loading && !error && !result && (
            <EmptyState 
              title="Awaiting Document" 
              description="Upload a document to run sharpness check and regulatory OCR extraction." 
              icon={<FileText className="w-12 h-12" />}
            />
          )}

          {result && !loading && !error && (
            <div className="space-y-6">
              <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-brand-navy">Audit Result</h3>
                  <p className="text-sm text-text-secondary mt-1">Action: <span className="text-text-primary font-medium">{result.action_required}</span></p>
                </div>
                <StatusBadge 
                  status={result.is_verified ? 'verified' : 'review'} 
                  label={result.is_verified ? 'VERIFIED COMPLIANT' : 'MANUAL REVIEW FLAGGED'}
                  size="md"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard 
                  label="OCR Confidence" 
                  value={`${result.ocr_confidence}%`} 
                  color={result.ocr_confidence > 80 ? 'green' : 'amber'} 
                  highlight 
                />
                <MetricCard 
                  label="Blur Score" 
                  value={result.blur_score} 
                  color={result.is_blurry ? 'red' : 'blue'}
                />
                <MetricCard 
                  label="Image Quality" 
                  value={result.image_quality} 
                  color={result.image_quality === 'Excellent' || result.image_quality === 'Good' ? 'green' : 'amber'}
                />
                <MetricCard 
                  label="Words Extracted" 
                  value={result.total_words_extracted} 
                />
              </div>

              <AnnotatedImageViewer 
                annotatedUrl={resolveImageUrl(result.annotated_image_url)}
                title="OpenCV Text Region Overlay"
              />

              <div className="panel p-5">
                <h4 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-4">Mandatory AICTE Regulatory Terms Found</h4>
                <div className="flex flex-wrap gap-2">
                  {result.keywords_found?.length > 0 ? (
                    result.keywords_found.map((k, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-success/10 border border-success/20 text-success text-sm font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {k}
                      </span>
                    ))
                  ) : (
                    <span className="text-text-muted italic">No mandatory AICTE keywords detected</span>
                  )}
                </div>
              </div>

              <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel">
                <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-4">Extracted Text Transcript Preview</h4>
                <div className="bg-surface-elevated border border-border-default rounded-lg p-4 max-h-[300px] overflow-y-auto">
                  <p className="font-mono text-sm text-text-primary whitespace-pre-wrap leading-relaxed">
                    {result.extracted_text_preview || "No text readable"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
