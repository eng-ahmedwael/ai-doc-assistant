import { RiskyClause } from '@/types/index';

export const cn = (...classes: (string | undefined | null | boolean)[]): string => {
  return classes.filter(Boolean).join(' ');
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export const formatDate = (dateString: string): string => {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
};

export const truncateText = (text: string, length: number): string => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

export const getRiskColor = (riskLevel: string): { bg: string; text: string; border: string } => {
  const riskMap: {
    [key: string]: { bg: string; text: string; border: string };
  } = {
    low: {
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-400',
      border: 'border-emerald-500/30',
    },
    medium: {
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      border: 'border-amber-500/30',
    },
    high: {
      bg: 'bg-orange-500/10',
      text: 'text-orange-400',
      border: 'border-orange-500/30',
    },
    critical: {
      bg: 'bg-red-500/10',
      text: 'text-red-400',
      border: 'border-red-500/30',
    },
  };
  return riskMap[riskLevel] || riskMap['medium'];
};

export const getRiskBadgeStyle = (riskLevel: string): string => {
  const styleMap: { [key: string]: string } = {
    low: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
    medium: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
    high: 'bg-orange-500/20 text-orange-300 border border-orange-500/40',
    critical: 'bg-red-500/20 text-red-300 border border-red-500/40',
  };
  return styleMap[riskLevel] || styleMap['medium'];
};

export const getOverallRiskLevel = (clauses: RiskyClause[]): string => {
  if (clauses.length === 0) return 'low';
  
  const riskOrder = { low: 0, medium: 1, high: 2, critical: 3 };
  const maxRisk = Math.max(
    ...clauses.map((c) => riskOrder[c.risk_level as keyof typeof riskOrder] || 0)
  );
  
  const riskLevels = ['low', 'medium', 'high', 'critical'];
  return riskLevels[maxRisk];
};

export const highlightText = (text: string, highlight: string): string => {
  if (!highlight) return text;
  const regex = new RegExp(`(${highlight})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
};

export const extractRiskSummary = (clauses: RiskyClause[]): {
  critical: number;
  high: number;
  medium: number;
  low: number;
} => {
  return {
    critical: clauses.filter((c) => c.risk_level === 'critical').length,
    high: clauses.filter((c) => c.risk_level === 'high').length,
    medium: clauses.filter((c) => c.risk_level === 'medium').length,
    low: clauses.filter((c) => c.risk_level === 'low').length,
  };
};

export const sortRiskClauses = (clauses: RiskyClause[]): RiskyClause[] => {
  const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  return [...clauses].sort(
    (a, b) =>
      (riskOrder[a.risk_level as keyof typeof riskOrder] || 4) -
      (riskOrder[b.risk_level as keyof typeof riskOrder] || 4)
  );
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 11);
};
