import { useState, useEffect } from 'react';
import { matchEvaluators } from '@/services/api';
import type { Evaluator } from '@/types/api';
import EvaluatorCard from '@/components/inspection/EvaluatorCard';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { Users, Search } from 'lucide-react';

export default function Evaluators() {
  const [discipline, setDiscipline] = useState('Computer Science and Engineering');
  const [city, setCity] = useState('Mumbai');
  const [evaluators, setEvaluators] = useState<Evaluator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvaluators = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await matchEvaluators(discipline, city);
      setEvaluators(data.matched_evaluators || []);
    } catch (err: any) {
      setError(err.message || 'Failed to match evaluators');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadEvaluators();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Evaluator Allocation</h1>
        <p className="text-text-secondary mt-1 text-sm">Multi-criteria ranking: Domain Expertise (40%) + Workload Bandwidth (30%) + Proximity (20%) + Seniority (10%).</p>
      </div>

      <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel flex flex-col md:flex-row items-end gap-4">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Applied Discipline</label>
          <select 
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
            className="w-full bg-surface-base border border-border-default rounded-md px-3 py-2 text-sm text-text-primary focus:border-accent-blue focus:outline-none"
          >
            <option value="Computer Science and Engineering">Computer Science & Engineering</option>
            <option value="Electronics and Communication Engineering">Electronics & Communication</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Civil Engineering">Civil Engineering</option>
            <option value="Management (MBA/PGDM)">Management (MBA/PGDM)</option>
          </select>
        </div>
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Applicant City</label>
          <select 
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full bg-surface-base border border-border-default rounded-md px-3 py-2 text-sm text-text-primary focus:border-accent-blue focus:outline-none"
          >
            <option value="Mumbai">Mumbai</option>
            <option value="Pune">Pune</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Mangalore">Mangalore</option>
          </select>
        </div>
        <button
          onClick={loadEvaluators}
          disabled={loading}
          className="w-full md:w-auto px-6 bg-accent-blue hover:opacity-90 text-white font-semibold py-2 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
        >
          <Search className="w-4 h-4" />
          Match Optimal Experts
        </button>
      </div>

      {error && <ErrorState title="Error" description={error} />}
      
      {loading ? (
        <LoadingState title="Calculating optimal evaluator ranking..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {evaluators.length > 0 ? (
            evaluators.map((ev, i) => (
              <EvaluatorCard key={ev.id || i} evaluator={ev} isTopMatch={i === 0} />
            ))
          ) : (
            <div className="col-span-full p-12 text-center text-text-muted border border-dashed border-border-default rounded-lg">
              <Users className="w-10 h-10 mx-auto mb-4 opacity-50" />
              <p>No evaluators found matching the criteria.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
