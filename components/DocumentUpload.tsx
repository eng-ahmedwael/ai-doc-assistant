'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, CheckCircle, AlertCircle, X } from 'lucide-react';
import { api } from '@/lib/api';
import { formatFileSize } from '@/utils/helpers';
import Button from './Button';

interface DocumentUploadProps {
  onUploadSuccess?: (data: any) => void;
  onUploadError?: (error: string) => void;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({ onUploadSuccess, onUploadError }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length) {
      uploadFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files?.length) {
      uploadFile(files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    // Validate file
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      const errorMsg = `File too large. Maximum size is ${formatFileSize(maxSize)}`;
      setError(errorMsg);
      onUploadError?.(errorMsg);
      return;
    }

    if (!file.type.includes('pdf')) {
      const errorMsg = 'Only PDF files are supported';
      setError(errorMsg);
      onUploadError?.(errorMsg);
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev < 90) return prev + Math.random() * 30;
          return prev;
        });
      }, 300);

      const response = await api.uploadDocument(file);
      clearInterval(progressInterval);
      setUploadProgress(100);
      setUploadedFile(file.name);
      onUploadSuccess?.(response);

      // Reset after a delay
      setTimeout(() => {
        setUploadedFile(null);
        setUploadProgress(0);
        setIsUploading(false);
      }, 2000);
    } catch (err) {
      const errorMsg = api.handleError(err);
      setError(errorMsg);
      onUploadError?.(errorMsg);
      setIsUploading(false);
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
          isDragging
            ? 'border-blue-400 bg-blue-500/10'
            : 'border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10'
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />

        <AnimatePresence mode="wait">
          {uploadedFile ? (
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
                <p className="text-sm text-neutral-400">{uploadedFile}</p>
              </div>
            </motion.div>
          ) : isUploading ? (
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
                    animate={{ width: `${uploadProgress}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                  />
                </div>
                <p className="text-xs text-neutral-400 mt-2">{Math.round(uploadProgress)}%</p>
              </div>
            </motion.div>
          ) : error ? (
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
                <p className="text-sm text-neutral-400">{error}</p>
              </div>
              <Button size="sm" onClick={() => setError(null)} variant="ghost">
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
};

export default DocumentUpload;
