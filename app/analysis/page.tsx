'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import Card from '@/components/Card';
import Button from '@/components/Button';
import RiskBadge from '@/components/RiskBadge';
import NeuralBackground from '@/components/NeuralBackground';
import { api } from '@/lib/api';
import { Document, AnalysisResponse } from '@/types/index';
import { formatDate, formatFileSize, sortRiskClauses } from '@/utils/helpers';
import { AlertCircle, Loader, BarChart3, TrendingUp, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AnalysisPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [analyses, setAnalyses] = useState<Map<string, AnalysisResponse>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);

  useEffect(() => {
    loadDocumentsAndAnalysis();
  }, []);

  const loadDocumentsAndAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const docsResponse = await api.getDocuments();
      setDocuments(docsResponse.documents);

      // Load analysis for each ready document
      const newAnalyses = new Map();
      for (const doc of docsResponse.documents) {
        if (doc.status === 'ready') {
          try {
            const analysis = await api.getRiskyClauses(doc.document_id);
            newAnalyses.set(doc.document_id, analysis);
          } catch (err) {
            console.error(`Failed to load analysis for ${doc.document_id}`);
          }
        }
      }
      setAnalyses(newAnalyses);

      if (newAnalyses.size > 0) {
        setSelectedDoc(Array.from(newAnalyses.keys())[0]);
      }
    } catch (err) {
      setError(api.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const selectedAnalysis = selectedDoc ? analyses.get(selectedDoc) : null;
  const selectedDocument = documents.find((d) => d.document_id === selectedDoc);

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
              <BarChart3 className="w-8 h-8 text-blue-400" />
              Document Analysis
            </h1>
            <p className="text-neutral-400">
              Review risk analysis and insights for your documents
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
                <p className="text-neutral-400">Loading analysis...</p>
              </div>
            </div>
          ) : analyses.size === 0 ? (
            <Card className="p-12 text-center">
              <FileText className="w-12 h-12 text-neutral-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No documents to analyze</h3>
              <p className="text-neutral-400 mb-6">
                Upload documents first to see their analysis
              </p>
              <Link href="/documents">
                <Button variant="primary">Go to Documents</Button>
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Document list sidebar */}
              <div className="lg:col-span-1">
                <Card className="p-4">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Documents
                  </h3>
                  <div className="space-y-2">
                    {Array.from(analyses.keys()).map((docId) => {
                      const doc = documents.find((d) => d.document_id === docId);
                      const analysis = analyses.get(docId)!;
                      return (
                        <button
                          key={docId}
                          onClick={() => setSelectedDoc(docId)}
                          className={`w-full text-left p-3 rounded-lg transition-all ${
                            selectedDoc === docId
                              ? 'bg-blue-500/20 border border-blue-500/40'
                              : 'hover:bg-blue-500/10 border border-transparent'
                          }`}
                        >
                          <p className="text-sm font-medium text-white truncate">
                            {doc?.filename}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <RiskBadge
                              level={analysis.overall_risk_level}
                              size="sm"
                              showIcon={false}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </Card>
              </div>

              {/* Analysis detail */}
              {selectedDocument && selectedAnalysis && (
                <motion.div
                  key={selectedDoc}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="lg:col-span-3 space-y-6"
                >
                  {/* Header */}
                  <Card className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                      <div>
                        <h2 className="text-2xl font-bold mb-2">{selectedDocument.filename}</h2>
                        <p className="text-sm text-neutral-400">
                          {formatDate(selectedDocument.upload_date)} •{' '}
                          {formatFileSize(selectedDocument.file_size)}
                        </p>
                      </div>
                      <RiskBadge level={selectedAnalysis.overall_risk_level} size="lg" />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-neutral-700">
                      {[
                        { label: 'Critical', count: selectedAnalysis.risky_clauses.filter((c) => c.risk_level === 'critical').length, color: 'text-red-400' },
                        { label: 'High', count: selectedAnalysis.risky_clauses.filter((c) => c.risk_level === 'high').length, color: 'text-orange-400' },
                        { label: 'Medium', count: selectedAnalysis.risky_clauses.filter((c) => c.risk_level === 'medium').length, color: 'text-amber-400' },
                        { label: 'Low', count: selectedAnalysis.risky_clauses.filter((c) => c.risk_level === 'low').length, color: 'text-emerald-400' },
                      ].map((item) => (
                        <div key={item.label} className="text-center">
                          <div className={`text-2xl font-bold ${item.color}`}>{item.count}</div>
                          <p className="text-xs text-neutral-400">{item.label}</p>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Summary */}
                  {selectedAnalysis.summary && (
                    <Card className="p-6">
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-400" />
                        Summary
                      </h3>
                      <p className="text-neutral-300 text-sm leading-relaxed">
                        {selectedAnalysis.summary}
                      </p>
                    </Card>
                  )}

                  {/* Risky clauses */}
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      Risk Findings ({selectedAnalysis.risky_clauses.length})
                    </h3>

                    {selectedAnalysis.risky_clauses.length > 0 ? (
                      <div className="space-y-4">
                        {sortRiskClauses(selectedAnalysis.risky_clauses).map(
                          (clause, index) => (
                            <div
                              key={index}
                              className="border border-neutral-700 rounded-lg p-4 hover:border-blue-500/30 transition-colors"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                                <p className="font-mono text-sm text-neutral-300 flex-1">
                                  &quot;{clause.clause_text}&quot;
                                </p>
                                <RiskBadge level={clause.risk_level} size="sm" showIcon={false} />
                              </div>

                              <div className="space-y-2">
                                <div>
                                  <p className="text-xs font-semibold text-neutral-400 uppercase">
                                    Issue
                                  </p>
                                  <p className="text-sm text-neutral-300">{clause.reason}</p>
                                </div>
                                <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3">
                                  <p className="text-xs font-semibold text-blue-400 uppercase mb-1">
                                    Recommendation
                                  </p>
                                  <p className="text-sm text-blue-200">{clause.recommendation}</p>
                                </div>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-neutral-400 py-8 text-center">
                        No risky clauses detected. This document appears to be low risk.
                      </p>
                    )}
                  </Card>

                  {/* Action buttons */}
                  <div className="flex gap-3">
                    <Link href={`/viewer/${selectedDoc}`} className="flex-1">
                      <Button variant="primary" className="w-full gap-2">
                        View Document <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link href="/compare" className="flex-1">
                      <Button variant="secondary" className="w-full">
                        Compare
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
