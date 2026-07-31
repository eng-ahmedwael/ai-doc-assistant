'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Card from '@/components/Card';
import PDFViewer from '@/components/PDFViewer';
import Chat from '@/components/Chat';
import NeuralBackground from '@/components/NeuralBackground';
import Button from '@/components/Button';
import RiskBadge from '@/components/RiskBadge';
import { api } from '@/lib/api';
import { Document, AnalysisResponse } from '@/types/index';
import { formatDate, formatFileSize, extractRiskSummary } from '@/utils/helpers';
import { ArrowLeft, Loader, AlertCircle, FileText, BarChart3 } from 'lucide-react';

export default function ViewerPage() {
  const params = useParams();
  const router = useRouter();
  const documentId = params.id as string;

  const [document, setDocument] = useState<Document | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'analysis'>('chat');

  useEffect(() => {
    loadDocument();
  }, [documentId]);

  useEffect(() => {
    if (document?.status === 'ready') {
      loadAnalysis();
    }
  }, [document]);

  const loadDocument = async () => {
    setLoading(true);
    try {
      const doc = await api.getDocument(documentId);
      setDocument(doc);
    } catch (err) {
      setError(api.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const loadAnalysis = async () => {
    setAnalysisLoading(true);
    try {
      const data = await api.getRiskyClauses(documentId);
      setAnalysis(data);
    } catch (err) {
      console.error('Error loading analysis:', api.handleError(err));
    } finally {
      setAnalysisLoading(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <NeuralBackground />
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="p-8 max-w-md w-full text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="font-semibold text-red-400 mb-2">Error</p>
            <p className="text-neutral-400 text-sm mb-6">{error}</p>
            <Button onClick={() => router.back()} variant="primary">
              Go Back
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  if (loading || !document) {
    return (
      <div className="min-h-screen flex flex-col">
        <NeuralBackground />
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader className="w-8 h-8 text-blue-400 animate-spin" />
            <p className="text-neutral-400">Loading document...</p>
          </div>
        </main>
      </div>
    );
  }

  const riskSummary = analysis ? extractRiskSummary(analysis.risky_clauses) : null;

  return (
    <div className="min-h-screen flex flex-col">
      <NeuralBackground />
      <Header />

      <main className="flex-1 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <motion.button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-6 transition-colors"
            whileHover={{ x: -4 }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </motion.button>

          {/* Document header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <FileText className="w-6 h-6 text-blue-400" />
                  <h1 className="text-3xl font-bold">{document.filename}</h1>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-neutral-400">
                  <span>{formatFileSize(document.file_size)}</span>
                  <span>•</span>
                  <span>{formatDate(document.upload_date)}</span>
                </div>
              </div>
              <span
                className={`px-4 py-2 rounded-lg font-medium text-sm self-start ${
                  document.status === 'ready'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : document.status === 'processing'
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-red-500/20 text-red-300'
                }`}
              >
                {document.status}
              </span>
            </div>

            {/* Risk summary */}
            {analysis && (
              <Card className="p-4 flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-400">Overall Risk:</span>
                  <RiskBadge level={analysis.overall_risk_level} />
                </div>
                <div className="flex gap-4 flex-wrap">
                  {riskSummary && (
                    <>
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="w-2 h-2 rounded-full bg-red-400"></span>
                        <span className="text-neutral-300">
                          {riskSummary.critical} Critical
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                        <span className="text-neutral-300">
                          {riskSummary.high} High
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        <span className="text-neutral-300">
                          {riskSummary.medium} Medium
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="text-neutral-300">
                          {riskSummary.low} Low
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </Card>
            )}
          </motion.div>

          {/* Main content - PDF and Chat */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
          >
            {/* PDF Viewer */}
            <div className="lg:col-span-2">
              <Card className="p-4" glass={true}>
                <PDFViewer
                  url={`data:application/pdf;base64,${document.extracted_text}`}
                  fileName={document.filename}
                />
              </Card>
            </div>

            {/* Chat Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-0 h-full" glass={true}>
                <Chat documentId={documentId} title="Document Assistant" />
              </Card>
            </div>
          </motion.div>

          {/* Analysis section */}
          {analysisLoading ? (
            <Card className="p-12 text-center">
              <Loader className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-4" />
              <p className="text-neutral-400">Analyzing document...</p>
            </Card>
          ) : analysis ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <BarChart3 className="w-6 h-6 text-blue-400" />
                  <h2 className="text-2xl font-bold">Risk Analysis</h2>
                </div>

                {analysis.risky_clauses.length > 0 ? (
                  <div className="space-y-4">
                    {analysis.risky_clauses.slice(0, 5).map((clause, index) => (
                      <div key={index} className="border border-neutral-700 rounded-lg p-4 hover:border-blue-500/30 transition-colors">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <p className="font-mono text-sm text-neutral-300 flex-1">
                            &quot;{clause.clause_text}&quot;
                          </p>
                          <RiskBadge level={clause.risk_level} size="sm" showIcon={false} />
                        </div>
                        <p className="text-sm text-neutral-400 mb-2">{clause.reason}</p>
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded p-2">
                          <p className="text-xs text-blue-300">
                            <strong>Recommendation:</strong> {clause.recommendation}
                          </p>
                        </div>
                      </div>
                    ))}

                    {analysis.risky_clauses.length > 5 && (
                      <p className="text-sm text-neutral-400 pt-4">
                        and {analysis.risky_clauses.length - 5} more risk factors...
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-neutral-400 py-8 text-center">
                    No risky clauses detected. This document appears safe.
                  </p>
                )}
              </Card>
            </motion.div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
