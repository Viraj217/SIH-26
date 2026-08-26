import { useState } from 'react';
import { searchRag } from '@/services/api';
import type { RagSearchResult } from '@/types/api';
import { EmptyState, LoadingState, ErrorState } from '@/components/ui/States';
import { BookOpen, Search, RotateCcw, CheckCircle } from 'lucide-react';

const EXAMPLE_QUERY = "What are the AICTE requirements for faculty-student ratio in an undergraduate engineering programme?";

export default function RagSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<RagSearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const data = await searchRag(trimmed);
      setResults(data.results || []);
    } catch (err: any) {
      console.error('AICTE RAG search failed:', err);
      setError('AICTE handbook search failed. Please make sure the RAG engine is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults(null);
    setError(null);
  };

  const handleApplyExample = () => {
    setQuery(EXAMPLE_QUERY);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">AICTE RAG Search</h1>
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-text-muted border border-border-default rounded bg-surface-elevated">
            APH 2024-27 SEARCH
          </span>
        </div>
        <p className="text-text-secondary text-sm">
          Search the official AICTE Approval Process Handbook for particular rules, infrastructure norms, faculty requirements, or approval conditions.
        </p>
      </div>

      {/* Search Input Panel */}
      <div className="bg-surface-panel border border-border-default rounded-lg p-6 shadow-panel space-y-4">
        <div className="flex items-center justify-between">
          <label htmlFor="rag-query" className="block text-sm font-semibold text-text-primary">
            AICTE Handbook Query
          </label>
          <button
            type="button"
            onClick={handleApplyExample}
            className="text-xs font-medium text-accent-blue hover:underline flex items-center gap-1"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            Load Example Query
          </button>
        </div>

        <textarea
          id="rag-query"
          rows={4}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Ask about a particular AICTE rule, requirement, infrastructure norm, faculty requirement, or approval condition...\n\nExample:\n${EXAMPLE_QUERY}`}
          className="w-full bg-surface-elevated border border-border-default rounded-lg p-3 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all resize-y"
        />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSearch}
            disabled={!query.trim() || loading}
            className="bg-accent-blue hover:opacity-90 text-white font-semibold px-5 py-2.5 rounded-lg transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm text-sm cursor-pointer"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching AICTE Handbook...' : 'Search AICTE Handbook'}
          </button>

          {(query || results || error) && (
            <button
              type="button"
              onClick={handleClear}
              className="bg-surface-elevated hover:bg-surface-elevated/80 text-text-secondary border border-border-default font-medium px-4 py-2.5 rounded-lg transition-all flex items-center gap-2 text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results Section */}
      <div>
        {loading && (
          <LoadingState
            title="Searching AICTE Handbook..."
            description="Retrieving relevant regulatory evidence and handbook chunks..."
          />
        )}

        {error && !loading && (
          <ErrorState
            title="Search Failed"
            description={error}
          />
        )}

        {!loading && !error && !results && (
          <EmptyState
            title="Awaiting Search Query"
            description="Enter a question above or click 'Load Example Query' to search the AICTE Approval Process Handbook."
            icon={<BookOpen className="w-12 h-12 text-text-muted/40" />}
          />
        )}

        {!loading && !error && results && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">
                  Retrieved AICTE Evidence
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Found {results.length} relevant handbook section{results.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="bg-surface-panel border border-border-default rounded-lg p-8 text-center text-text-secondary text-sm">
                No matching AICTE handbook chunks found for your query. Try rephrasing your search terms.
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((item, index) => {
                  const similarityPct = (item.similarity * 100).toFixed(1);
                  return (
                    <div
                      key={item.id || index}
                      className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel space-y-3 hover:border-border-strong transition-all"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-default pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-accent-blue bg-accent-blue-dim px-2 py-0.5 rounded border border-accent-blue/20">
                              SOURCE {String(index + 1).padStart(2, '0')}
                            </span>
                            <h4 className="text-sm font-bold text-brand-navy">
                              {item.document || 'AICTE Approval Process Handbook 2024-2027'}
                            </h4>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                            <span>
                              Page: <strong className="text-text-primary">{item.page ?? 'N/A'}</strong>
                            </span>
                            <span>•</span>
                            <span>
                              Section: <strong className="text-text-primary">{item.section || 'General Norms'}</strong>
                            </span>
                          </div>
                        </div>

                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-success/10 border border-success/30 text-success">
                          {similarityPct}% MATCH
                        </span>
                      </div>

                      <div className="bg-surface-elevated border border-border-default rounded-lg p-4 font-mono text-xs text-text-primary leading-relaxed whitespace-pre-wrap">
                        {item.content}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
