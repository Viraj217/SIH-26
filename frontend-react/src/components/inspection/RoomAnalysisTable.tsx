import type { RoomResult } from '@/types/api';
import StatusBadge from '../ui/StatusBadge';

interface RoomAnalysisTableProps {
  rooms: RoomResult[];
}

export default function RoomAnalysisTable({ rooms }: RoomAnalysisTableProps) {
  if (!rooms || rooms.length === 0) {
    return <div className="p-4 text-center text-text-muted">No rooms detected.</div>;
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border-default bg-surface-elevated">
            <th className="px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Room ID</th>
            <th className="px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Category & Details</th>
            <th className="px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Measured Area</th>
            <th className="px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Required Norm</th>
            <th className="px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Compliance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default">
          {rooms.map((r, i) => (
            <tr key={i} className="hover:bg-surface-elevated transition-colors">
              <td className="px-4 py-3 text-sm font-mono text-text-primary">
                {r.room_id}
              </td>
              <td className="px-4 py-3">
                <div className="text-sm font-medium text-text-primary">
                  {r.display_name || r.room_type}
                </div>
                {r.ocr_label_detected && r.ocr_label_detected !== '(No text label detected)' && (
                  <div className="text-xs text-accent-cyan font-mono mt-1">
                    OCR: "{r.ocr_label_detected}"
                  </div>
                )}
                {r.dimension_text && r.dimension_text !== 'Estimated from pixel scale' && (
                  <div className="text-xs text-warning mt-1 flex items-center gap-1">
                    📐 {r.dimension_text}
                  </div>
                )}
                <div className="text-xs text-text-muted mt-1">
                  Type: {r.room_type}
                </div>
              </td>
              <td className="px-4 py-3 text-sm font-semibold text-text-primary">
                {r.measured_area_m2} m²
              </td>
              <td className="px-4 py-3 text-sm text-text-secondary">
                {r.required_area_m2} m²
              </td>
              <td className="px-4 py-3">
                {r.is_compliant ? (
                  <StatusBadge status="compliant" />
                ) : (
                  <div className="flex flex-col items-start gap-1">
                    <StatusBadge status="deficient" />
                    <span className="text-xs text-critical font-medium">-{r.shortfall_m2} m² shortfall</span>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
