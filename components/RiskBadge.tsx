'use client';

import React from 'react';
import { AlertCircle, AlertTriangle, AlertOctagon } from 'lucide-react';
import { getRiskBadgeStyle } from '@/utils/helpers';

interface RiskBadgeProps {
  level: 'low' | 'medium' | 'high' | 'critical';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

const RiskBadge: React.FC<RiskBadgeProps> = ({ level, size = 'md', showIcon = true }) => {
  const getIcon = () => {
    switch (level) {
      case 'low':
        return null;
      case 'medium':
        return <AlertCircle className={`w-${size === 'sm' ? '3' : size === 'md' ? '4' : '5'} h-${size === 'sm' ? '3' : size === 'md' ? '4' : '5'}`} />;
      case 'high':
        return <AlertTriangle className={`w-${size === 'sm' ? '3' : size === 'md' ? '4' : '5'} h-${size === 'sm' ? '3' : size === 'md' ? '4' : '5'}`} />;
      case 'critical':
        return <AlertOctagon className={`w-${size === 'sm' ? '3' : size === 'md' ? '4' : '5'} h-${size === 'sm' ? '3' : size === 'md' ? '4' : '5'}`} />;
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full font-medium ${getRiskBadgeStyle(level)} ${sizeClasses[size]}`}>
      {showIcon && getIcon()}
      {level.charAt(0).toUpperCase() + level.slice(1)}
    </div>
  );
};

export default RiskBadge;
