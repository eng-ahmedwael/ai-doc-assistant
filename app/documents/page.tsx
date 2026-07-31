'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Card from '@/components/Card';
import Button from '@/components/Button';
import DocumentUpload from '@/components/DocumentUpload';
import NeuralBackground from '@/components/NeuralBackground';
import { api } from '@/lib/api';
import { Document } from '@/types/index';
import { formatDate, formatFileSize } from '@/utils/helpers';
import { FileText, Trash2, Eye, AlertCircle, Loader } from 'lucide-react';

export default function DocumentsPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getDocuments();
      setDocuments(response.documents);
    } catch (err) {
      const errorMsg = api.handleError(err);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (docId: string) => {
    setDeleting(docId);
    try {
      await api.deleteDocument(docId);
      setDocuments((prev) => prev.filter((doc) => doc.document_id !== docId));
    } catch (err) {
      const errorMsg = api.handleError(err);
      setError(errorMsg);
    } finally {
      setDeleting(null);
    }
  };

  const handleUploadSuccess = () => {
    loadDocuments();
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
            <h1 className="text-4xl font-bold mb-2">Your Documents</h1>
            <p className="text-neutral-400">
              Manage all your uploaded documents and access their analysis
            </p>
          </motion.div>

          {/* Upload section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <Card className="p-8">
              <DocumentUpload onUploadSuccess={handleUploadSuccess} />
            </Card>
          </motion.div>

          {/* Error message */}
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

          {/* Documents grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <Loader className="w-8 h-8 text-blue-400 animate-spin" />
                <p className="text-neutral-400">Loading documents...</p>
              </div>
            </div>
          ) : documents.length === 0 ? (
            <Card className="p-12 text-center">
              <FileText className="w-12 h-12 text-neutral-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
              <p className="text-neutral-400">
                Upload your first document to get started with AI-powered analysis
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {documents.map((doc, index) => (
                <motion.div
                  key={doc.document_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="h-full p-6 flex flex-col gap-4">
                    {/* Icon and status */}
                    <div className="flex items-start justify-between">
                      <div className="relative w-10 h-10">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-50" />
                        <div className="relative bg-black rounded-lg w-10 h-10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-400" />
                        </div>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          doc.status === 'ready'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : doc.status === 'processing'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-1 truncate">
                        {doc.filename}
                      </h3>
                      <p className="text-sm text-neutral-400">
                        {formatFileSize(doc.file_size)}
                      </p>
                      <p className="text-xs text-neutral-500 mt-2">
                        {formatDate(doc.upload_date)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 border-t border-neutral-700">
                      <Button
                        size="sm"
                        variant="primary"
                        className="flex-1"
                        disabled={doc.status !== 'ready'}
                        onClick={() =>
                          doc.status === 'ready' &&
                          router.push(`/viewer/${doc.document_id}`)
                        }
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={deleting === doc.document_id}
                        onClick={() => handleDelete(doc.document_id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
