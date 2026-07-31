// Document types
export interface Document {
  document_id: string;
  filename: string;
  file_size: number;
  upload_date: string;
  status: 'processing' | 'ready' | 'failed';
  extracted_text?: string;
}

export interface DocumentListResponse {
  documents: Document[];
  total_count: number;
  page: number;
  page_size: number;
}

export interface DocumentUploadResponse {
  document_id: string;
  filename: string;
  file_size: number;
  upload_date: string;
  status: string;
}

// Chat types
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  document_id: string;
  question: string;
  chat_history?: ChatMessage[];
}

export interface ChatResponse {
  answer: string;
  sources?: string[];
}

// Analysis types
export interface RiskLevel {
  level: 'low' | 'medium' | 'high' | 'critical';
  description: string;
}

export interface RiskyClause {
  clause_text: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  reason: string;
  recommendation: string;
}

export interface AnalysisResponse {
  risky_clauses: RiskyClause[];
  overall_risk_level: 'low' | 'medium' | 'high' | 'critical';
  key_sections: string[];
  summary: string;
}

export interface SummaryResponse {
  summary: string;
  key_points: string[];
  document_type?: string;
}

// Comparison types
export interface ComparisonRequest {
  document_id_1: string;
  document_id_2: string;
}

export interface DifferencesInRisks {
  only_in_first: RiskyClause[];
  only_in_second: RiskyClause[];
  severity_difference: Array<{
    clause_text: string;
    first_risk_level: string;
    second_risk_level: string;
  }>;
}

export interface ComparisonResponse {
  document_1_id: string;
  document_1_name: string;
  document_2_id: string;
  document_2_name: string;
  similarities: string[];
  differences: string[];
  risk_comparison: DifferencesInRisks;
  verdict: string;
  recommendation: string;
}

// API Request/Response types
export interface ApiError {
  detail: string;
  error?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}
