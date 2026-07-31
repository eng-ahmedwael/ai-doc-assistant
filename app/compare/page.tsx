'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import Card from '@/components/Card';
import Button from '@/components/Button';
import RiskBadge from '@/components/RiskBadge';
import NeuralBackground from '@/components/NeuralBackground';
import { api } from '@/lib/api';
import { Document, ComparisonResponse } from '@/types/index';
import { AlertCircle, Loader, GitCompare, CheckCircle, X } from 'lucide-react';

export default function ComparePage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [doc1, setDoc1] = useState<string>('');
  const [doc2, setDoc2] = useState<string>('');
  const [comparison, setComparison] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getDocuments();
      const readyDocs = response.documents.filter((d) => d.status === 'ready');
      setDocuments(readyDocs);
      if (readyDocs.length >= 2) {
        setDoc1(readyDocs[0].document_id);
        setDoc2(readyDocs[1].document_id);
      }
    } catch (err) {
      setError(api.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async () => {
    if (!doc1 || !doc2) {
      setError('Please select two documents to compare');
      return;
    }

    setComparing(true);
    setError(null);
    try {
      const result = await api.compareDocuments({
        document_id_1: doc1,
        document_id_2: doc2,
      });
      setComparison(result);
    } catch (err) {
      setError(api.handleError(err));
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <NeuralBackground />
      <Header />

      <main className="flex-1 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <GitCompare className="w-8 h-8 text-blue-400" />
              Compare Documents
            </h1>
            <p className="text-neutral-400">
              Analyze differences and similarities between two documents
            </p>
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-400">Error</p>
                <p className="text-sm text-red-300">{error}</p>
              </div>
            </motion.div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <Loader className="w-8 h-8 text-blue-400 animate-spin" />
                <p className="text-neutral-400">Loading documents...</p>
              </div>
            </div>
          ) : documents.length < 2 ? (
            <Card className="p-12 text-center">
              <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Need at least 2 documents</h3>
              <p className="text-neutral-400">
                You need at least 2 processed documents to compare. Please upload more documents.
              </p>
            </Card>
          ) : (
            <div className="space-y-8">
              {/* Document selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-6 sm:p-8">
                  <h2 className="text-2xl font-bold mb-6">Select Documents</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                    {/* Document 1 */}
                    <div>
                      <label className="block text-sm font-medium mb-2">First Document</label>
                      <select
                        value={doc1}
                        onChange={(e) => setDoc1(e.target.value)}
                        className="w-full px-4 py-2.5 bg-neutral-900 border border-neutral-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select document...</option>
                        {documents.map((doc) => (
                          <option key={doc.document_id} value={doc.document_id}>
                            {doc.filename}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-end justify-center">
                      <div className="text-neutral-400 text-sm font-medium">VS</div>
                    </div>

                    {/* Document 2 */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Second Document</label>
                      <select
                        value={doc2}
                        onChange={(e) => setDoc2(e.target.value)}
                        className="w-full px-4 py-2.5 bg-neutral-900 border border-neutral-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select document...</option>
                        {documents.map((doc) => (
                          <option key={doc.document_id} value={doc.document_id}>
                            {doc.filename}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Button
                    onClick={handleCompare}
                    loading={comparing}
                    disabled={!doc1 || !doc2 || comparing}
                    variant="primary"
                    size="lg"
                    className="w-full gap-2"
                  >
                    <GitCompare className="w-5 h-5" />
                    Compare Documents
                  </Button>
                </Card>
              </motion.div>

              {/* Comparison results */}
              {comparison && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Verdict */}
                  <Card className="p-6 sm:p-8 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/30">
                    <h2 className="text-2xl font-bold mb-4">Comparison Summary</h2>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-neutral-400 mb-1">Verdict</p>
                        <p className="text-lg text-neutral-100">{comparison.verdict}</p>
                      </div>
                      <div>
                        <p className="text-sm text-neutral-400 mb-1">Recommendation</p>
                        <p className="text-neutral-100">{comparison.recommendation}</p>
                      </div>
                    </div>
                  </Card>

                  {/* Similarities */}
                  {comparison.similarities.length > 0 && (
                    <Card className="p-6">
                      <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                        Similarities ({comparison.similarities.length})
                      </h3>
                      <ul className="space-y-2">
                        {comparison.similarities.map((sim, i) => (
                          <li key={i} className="flex gap-2 text-neutral-300 text-sm">
                            <span className="text-emerald-400">•</span>
                            {sim}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}

                  {/* Differences */}
                  {comparison.differences.length > 0 && (
                    <Card className="p-6">
                      <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <X className="w-5 h-5 text-amber-400" />
                        Differences ({comparison.differences.length})
                      </h3>
                      <ul className="space-y-2">
                        {comparison.differences.map((diff, i) => (
                          <li key={i} className="flex gap-2 text-neutral-300 text-sm">
                            <span className="text-amber-400">•</span>
                            {diff}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}

                  {/* Risk Comparison */}
                  {comparison.risk_comparison && (
                    <Card className="p-6">
                      <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        Risk Comparison
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Only in first */}
                        {comparison.risk_comparison.only_in_first.length > 0 && (
                          <div>
                            <p className="text-sm font-semibold text-blue-300 mb-3">
                              Issues only in first document
                            </p>
                            <div className="space-y-2">
                              {comparison.risk_comparison.only_in_first.map((clause, i) => (
                                <div key={i} className="p-3 bg-blue-500/10 border border-blue-500/20 rounded text-sm">
                                  <div className="flex items-start gap-2 mb-1">
                                    <span className="text-xs truncate">&quot;{clause.clause_text}&quot;</span>
                                    <RiskBadge level={clause.risk_level} size="sm" showIcon={false} />
                                  </div>
                                  <p className="text-xs text-neutral-400">{clause.reason}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Only in second */}
                        {comparison.risk_comparison.only_in_second.length > 0 && (
                          <div>
                            <p className="text-sm font-semibold text-purple-300 mb-3">
                              Issues only in second document
                            </p>
                            <div className="space-y-2">
                              {comparison.risk_comparison.only_in_second.map((clause, i) => (
                                <div key={i} className="p-3 bg-purple-500/10 border border-purple-500/20 rounded text-sm">
                                  <div className="flex items-start gap-2 mb-1">
                                    <span className="text-xs truncate">&quot;{clause.clause_text}&quot;</span>
                                    <RiskBadge level={clause.risk_level} size="sm" showIcon={false} />
                                  </div>
                                  <p className="text-xs text-neutral-400">{clause.reason}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Severity differences */}
                      {comparison.risk_comparison.severity_difference.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-neutral-700">
                          <p className="text-sm font-semibold text-amber-300 mb-3">
                            Different severity levels
                          </p>
                          <div className="space-y-2">
                            {comparison.risk_comparison.severity_difference.map((item, i) => (
                              <div key={i} className="p-3 bg-amber-500/10 border border-amber-500/20 rounded text-sm">
                                <p className="text-xs mb-2">&quot;{item.clause_text}&quot;</p>
                                <div className="flex items-center gap-2">
                                  <RiskBadge level={item.first_risk_level as any} size="sm" showIcon={false} />
                                  <span className="text-xs text-neutral-400">→</span>
                                  <RiskBadge level={item.second_risk_level as any} size="sm" showIcon={false} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </Card>
                  )}
                </motion.div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
