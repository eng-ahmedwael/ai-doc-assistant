'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FileText, LogOut } from 'lucide-react';

interface HeaderProps {
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-black/40 border-b border-blue-500/20">
      <div className="max-w-full px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-75 group-hover:opacity-100 transition" />
              <div className="relative bg-black rounded-lg p-2">
                <FileText className="w-6 h-6 text-blue-400" />
              </div>
            </motion.div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold gradient-text">DocAI</h1>
              <p className="text-xs text-blue-300">Intelligence Platform</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/documents" className="text-sm text-neutral-300 hover:text-blue-400 transition-colors">
              Documents
            </Link>
            <Link href="/analysis" className="text-sm text-neutral-300 hover:text-blue-400 transition-colors">
              Analysis
            </Link>
            <Link href="/compare" className="text-sm text-neutral-300 hover:text-blue-400 transition-colors">
              Compare
            </Link>
          </nav>

          {/* User section */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-neutral-100">{user.name}</p>
                  <p className="text-xs text-neutral-400">{user.email}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 text-neutral-300 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-blue-500/50 transition-all"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
