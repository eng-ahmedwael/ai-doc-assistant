'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Loader, AlertCircle } from 'lucide-react';
import Button from './Button';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface PDFViewerProps {
  url: string;
  fileName?: string;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ url, fileName }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pdf, setPdf] = useState<pdfjsLib.PDFDocument | null>(null);
  const [scale, setScale] = useState(1.5);

  useEffect(() => {
    const loadPDF = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch the PDF
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to load PDF: ${response.statusText}`);

        const arrayBuffer = await response.arrayBuffer();
        const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        setPdf(pdfDoc);
        setTotalPages(pdfDoc.numPages);
        setCurrentPage(1);

        setLoading(false);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load PDF';
        setError(errorMsg);
        setLoading(false);
      }
    };

    loadPDF();
  }, [url]);

  useEffect(() => {
    if (!pdf) return;

    const renderPage = async () => {
      try {
        const page = await pdf.getPage(currentPage);
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport: viewport,
        }).promise;
      } catch (err) {
        console.error('Error rendering page:', err);
      }
    };

    renderPage();
  }, [pdf, currentPage, scale]);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(3, prev + 0.25));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(0.5, prev - 0.25));
  };

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black/40 rounded-lg">
        <div className="flex flex-col items-center gap-4 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <div>
            <p className="font-semibold text-red-400">Failed to load PDF</p>
            <p className="text-sm text-neutral-400 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black/40 rounded-lg">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 text-blue-400 animate-spin" />
          <p className="text-neutral-400">Loading PDF...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-black/40 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 p-4 border-b border-neutral-700 bg-black/60">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handlePrevPage} disabled={currentPage === 1}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="px-3 py-1.5 bg-neutral-800 rounded text-sm">
            {currentPage} / {totalPages}
          </div>
          <Button size="sm" variant="ghost" onClick={handleNextPage} disabled={currentPage === totalPages}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handleZoomOut} disabled={scale <= 0.5}>
            −
          </Button>
          <div className="px-2 py-1 bg-neutral-800 rounded text-xs min-w-fit">
            {Math.round(scale * 100)}%
          </div>
          <Button size="sm" variant="ghost" onClick={handleZoomIn} disabled={scale >= 3}>
            +
          </Button>
        </div>

        {fileName && <p className="text-sm text-neutral-400 hidden sm:block">{fileName}</p>}
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-auto flex items-start justify-center p-4 bg-gradient-to-b from-black/60 to-black/40">
        <motion.canvas
          ref={canvasRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="shadow-lg rounded-lg border border-neutral-700"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
      </div>
    </div>
  );
};

export default PDFViewer;
