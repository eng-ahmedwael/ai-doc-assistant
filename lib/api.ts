import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';
import * as Types from '@/types/index';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class APIClient {
  private client: AxiosInstance;
  private retryCount = 0;
  private maxRetries = 3;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Request interceptor for logging
    this.client.interceptors.request.use((config) => {
      if (process.env.NODE_ENV === 'development') {
        console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
      }
      return config;
    });

    // Response interceptor for error handling and retry
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        this.retryCount = 0;
        if (process.env.NODE_ENV === 'development') {
          console.log(`[API Response] ${response.status} ${response.config.url}`);
        }
        return response;
      },
      async (error: AxiosError) => {
        const config = error.config;
        
        if (process.env.NODE_ENV === 'development') {
          console.error(`[API Error] ${error.response?.status} ${error.config?.url}`, error.response?.data);
        }

        // Retry logic for network errors
        if (!error.response && this.retryCount < this.maxRetries) {
          this.retryCount++;
          if (config) {
            return new Promise((resolve) => {
              setTimeout(() => resolve(this.client(config)), 1000 * this.retryCount);
            });
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Document endpoints
  async uploadDocument(file: File): Promise<Types.DocumentUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post<Types.DocumentUploadResponse>(
      '/documents/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  async getDocuments(page: number = 1, pageSize: number = 10): Promise<Types.DocumentListResponse> {
    const response = await this.client.get<Types.DocumentListResponse>('/documents/', {
      params: { page, page_size: pageSize },
    });
    return response.data;
  }

  async getDocument(documentId: string): Promise<Types.Document> {
    const response = await this.client.get<Types.Document>(`/documents/${documentId}`);
    return response.data;
  }

  async deleteDocument(documentId: string): Promise<{ message: string }> {
    const response = await this.client.delete<{ message: string }>(`/documents/${documentId}`);
    return response.data;
  }

  // Chat endpoints
  async askQuestion(request: Types.ChatRequest): Promise<Types.ChatResponse> {
    const response = await this.client.post<Types.ChatResponse>('/chat/ask', request);
    return response.data;
  }

  async askQuestionStream(request: Types.ChatRequest): Promise<Response> {
    // For streaming responses, we'll use fetch
    return fetch(`${API_BASE_URL}/chat/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
  }

  // Analysis endpoints
  async getSummary(documentId: string): Promise<Types.SummaryResponse> {
    const response = await this.client.post<Types.SummaryResponse>(
      `/analysis/summary/${documentId}`
    );
    return response.data;
  }

  async getRiskyClauses(documentId: string): Promise<Types.AnalysisResponse> {
    const response = await this.client.post<Types.AnalysisResponse>(
      `/analysis/risky-clauses/${documentId}`
    );
    return response.data;
  }

  // Comparison endpoints
  async compareDocuments(request: Types.ComparisonRequest): Promise<Types.ComparisonResponse> {
    const response = await this.client.post<Types.ComparisonResponse>('/compare', request);
    return response.data;
  }

  // Error handler
  handleError(error: unknown): string {
    if (axios.isAxiosError(error)) {
      if (error.response?.data && typeof error.response.data === 'object') {
        const data = error.response.data as any;
        return data.detail || data.error || error.message;
      }
      return error.message;
    }
    return 'An unknown error occurred';
  }
}

export const api = new APIClient();
