'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, CheckCircle, AlertCircle, X } from 'lucide-react';
import { api } from '@/lib/api';
import { formatFileSize } from '@/utils/helpers';
import Button from './Button';

interface DocumentUploadProps {
  onUploadSuccess?: (data: { document_id: string; filename: string; status: string }) => void;
  onUploadError?: (error: string) => void;
}

interface UploadState {
  isDragging: boolean;
  isUploading: boolean;
  uploadedFile: string | null;
  error: string | null;
  uploadProgress: number;
}

const DocumentUpload = React.memo<DocumentUploadProps>(({ onUploadSuccess, onUploadError }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout>();
  
  const [state, setState] = useState<UploadState>({
    isDragging: false,
    isUploading: false,
    uploadedFile: null,
    error: null,
    uploadProgress: 0,
  });

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setState((prev) => ({ ...prev, isDragging: true }));
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setState((prev) => ({ ...prev, isDragging: false }));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setState((prev) => ({ ...prev, isDragging: false }));
    const files = e.dataTransfer.files;
    if (files?.length) {
      uploadFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files?.length) {
      uploadFile(files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const uploadFile = async (file: File) => {
    // Validate file
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      const errorMsg = `File too large. Maximum size is ${formatFileSize(maxSize)}`;
      setState((prev) => ({ ...prev, error: errorMsg }));
      onUploadError?.(errorMsg);
      return;
    }

    if (!file.type.includes('pdf')) {
      const errorMsg = 'Only PDF files are supported';
      setState((prev) => ({ ...prev, error: errorMsg }));
      onUploadError?.(errorMsg);
      return;
    }

    setState((prev) => ({ ...prev, isUploading: true, error: null, uploadProgress: 0 }));

    try {
      // Simulate upload progress
      progressIntervalRef.current = setInterval(() => {
        setState((prev) => ({
          ...prev,
          uploadProgress: prev.uploadProgress < 90 ? prev.uploadProgress + Math.random() * 30 : prev.uploadProgress,
        }));
      }, 300);

      const response = await api.uploadDocument(file);
      
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      
      setState((prev) => ({ ...prev, uploadProgress: 100, uploadedFile: file.name }));
      onUploadSuccess?.(response);

      // Reset after a delay
      const resetTimer = setTimeout(() => {
        setState((prev) => ({ ...prev, uploadedFile: null, uploadProgress: 0, isUploading: false }));
      }, 2000);

      return () => clearTimeout(resetTimer);
    } catch (err) {
      const errorMsg = api.handleError(err);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      setState((prev) => ({ ...prev, error: errorMsg, isUploading: false }));
      onUploadError?.(errorMsg);
    }
  };

  return (
    <div className="w-full">
      <motion.div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        whileHover={{ borderColor: 'rgba(14, 165, 233, 0.4)' }}
        className={`relative rounded-xl border-2 border-dashed transition-colors p-8 text-center cursor-pointer ${
          state.isDragging
            ? 'border-blue-400 bg-blue-500/10'
            : 'border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10'
        }`}
        onClick={handleBrowseClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
          disabled={state.isUploading}
          aria-label="Select PDF file to upload"
        />

        <AnimatePresence mode="wait">
          {state.uploadedFile ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-4"
            >
              <CheckCircle className="w-12 h-12 text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-400">Upload successful!</p>
                <p className="text-sm text-neutral-400">{state.uploadedFile}</p>
              </div>
            </motion.div>
          ) : state.isUploading ? (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur opacity-75" />
                <div className="relative bg-black rounded-full w-12 h-12 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-blue-400 animate-bounce" />
                </div>
              </div>
              <div>
                <p className="font-semibold text-blue-400">Uploading...</p>
                <div className="w-48 h-2 bg-neutral-700 rounded-full mt-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${state.uploadProgress}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                  />
                </div>
                <p className="text-xs text-neutral-400 mt-2">{Math.round(state.uploadProgress)}%</p>
              </div>
            </motion.div>
          ) : state.error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-4"
            >
              <AlertCircle className="w-12 h-12 text-red-400" />
              <div>
                <p className="font-semibold text-red-400">Upload failed</p>
                <p className="text-sm text-neutral-400">{state.error}</p>
              </div>
              <Button 
                size="sm" 
                onClick={() => setState((prev) => ({ ...prev, error: null }))} 
                variant="ghost"
              >
                Try again
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur opacity-50" />
                <div className="relative bg-black rounded-full p-3">
                  <Upload className="w-6 h-6 text-blue-400" />
                </div>
              </div>
              <div>
                <p className="font-semibold text-neutral-100">Drop your PDF here</p>
                <p className="text-sm text-neutral-400">or click to select a file</p>
              </div>
              <p className="text-xs text-neutral-500">Max 50MB</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
});

DocumentUpload.displayName = 'DocumentUpload';

export default DocumentUpload;
