'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import DocumentUpload from '@/components/DocumentUpload';
import Card from '@/components/Card';
import Button from '@/components/Button';
import NeuralBackground from '@/components/NeuralBackground';
import { Sparkles, Brain, Shield, Zap, ArrowRight } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [documents, setDocuments] = useState<any[]>([]);

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced AI algorithms analyze documents for risks and insights',
    },
    {
      icon: Shield,
      title: 'Risk Detection',
      description: 'Identify risky clauses and potential issues before they become problems',
    },
    {
      icon: Zap,
      title: 'Smart Comparison',
      description: 'Compare multiple documents side-by-side with intelligent insights',
    },
    {
      icon: Sparkles,
      title: 'Interactive Chat',
      description: 'Ask questions about your documents and get instant answers',
    },
  ];

  const handleUploadSuccess = (data: any) => {
    // Refresh documents list
    setDocuments((prev) => [
      ...prev,
      { document_id: data.document_id, filename: data.filename, status: data.status },
    ]);

    // Redirect to viewer
    setTimeout(() => {
      router.push(`/viewer/${data.document_id}`);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <NeuralBackground />
      <Header />

      {/* Hero Section */}
      <main className="flex-1 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
          {/* Hero content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12 sm:mb-16"
          >
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6">
              <span className="gradient-text">Intelligent Document Analysis</span>
              <br />
              <span className="text-white">Powered by AI</span>
            </h1>
            <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mx-auto mb-8">
              Upload, analyze, and compare your documents with advanced AI intelligence. Get actionable insights, detect risks, and make better decisions.
            </p>
          </motion.div>

          {/* Upload section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-16 sm:mb-24"
          >
            <Card className="p-6 sm:p-8 lg:p-12">
              <DocumentUpload onUploadSuccess={handleUploadSuccess} />
            </Card>
          </motion.div>

          {/* Features grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  whileHover={{ y: -5 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <Card className="h-full p-6">
                    <div className="flex flex-col gap-4">
                      <div className="relative w-12 h-12">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-50" />
                        <div className="relative bg-black rounded-lg w-12 h-12 flex items-center justify-center">
                          <Icon className="w-6 h-6 text-blue-400" />
                        </div>
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{feature.title}</h3>
                        <p className="text-sm text-neutral-400 mt-1">{feature.description}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-8 sm:p-12 text-center glass"
          >
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to get started?</h2>
            <p className="text-neutral-300 mb-6 max-w-xl mx-auto">
              Upload your first document above to experience the power of AI-driven document intelligence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => router.push('/documents')}
                variant="primary"
                size="lg"
                className="gap-2"
              >
                View All Documents <ArrowRight className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="lg">
                Learn More
              </Button>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-blue-500/10 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-neutral-400 text-sm">
            <p>© 2024 AI Document Intelligence Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
