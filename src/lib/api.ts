import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Entity types
export interface EntityData {
  id?: number;
  cin: string;
  pan: string;
  name: string;
  sector: string;
  turnover: number;
  loan_type?: string;
  loan_amount?: number;
  tenure_months?: number;
  interest_rate?: number;
}

export interface EntityResponse {
  id: number;
  cin: string;
  pan: string;
  name: string;
  sector: string;
  turnover: number;
  loan_type?: string;
  loan_amount?: number;
  tenure_months?: number;
  interest_rate?: number;
  status: string;
  created_at: string;
}

export interface ValidationResponse {
  valid: boolean;
  message: string;
  entity_id?: number;
}

export interface DocumentData {
  id: number;
  filename: string;
  file_type: string;
  document_class?: string;
  classification_confidence?: number;
  uploaded_at: string;
}

export interface AnnualReportData {
  id: number;
  year: number;
  revenue?: number;
  ebitda?: number;
  net_profit?: number;
  cashflow_from_operations?: number;
  total_debt?: number;
  total_equity?: number;
  debt_to_equity?: number;
  interest_coverage?: number;
  profit_margin?: number;
}

export interface BorrowingProfileData {
  id: number;
  loan_amount?: number;
  tenure_months?: number;
  interest_rate?: number;
  emi?: number;
  purpose?: string;
  lender_name?: string;
}

export interface RecommendationData {
  entity_id: number;
  status: 'approved' | 'flagged' | 'rejected';
  score: number;
  reasoning: string;
  warnings: string[];
  swot_analysis: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
}

export interface ReportData {
  entity: EntityData;
  annual_report: AnnualReportData;
  borrowing_profile: BorrowingProfileData;
  recommendation: RecommendationData;
  historical_data: AnnualReportData[];
}

// Onboarding API
export const onboardEntity = async (data: EntityData): Promise<EntityResponse> => {
  const response = await api.post('/onboard', data);
  return response.data;
};

export const validateEntity = async (cin?: string, pan?: string): Promise<ValidationResponse> => {
  const response = await api.post('/onboard/validate', { cin, pan });
  return response.data;
};

export const getEntity = async (entityId: number): Promise<EntityResponse> => {
  const response = await api.get(`/onboard/${entityId}`);
  return response.data;
};

export const listEntities = async (): Promise<EntityResponse[]> => {
  const response = await api.get('/onboard');
  return response.data;
};

// Upload API
export const uploadDocument = async (entityId: number, file: File): Promise<any> => {
  const formData = new FormData();
  formData.append('entity_id', entityId.toString());
  formData.append('file', file);
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getEntityDocuments = async (entityId: number): Promise<DocumentData[]> => {
  const response = await api.get(`/upload/entity/${entityId}`);
  return response.data.documents;
};

export const reclassifyDocument = async (documentId: number, documentClass: string): Promise<any> => {
  const formData = new FormData();
  formData.append('document_class', documentClass);
  const response = await api.put(`/upload/${documentId}/reclassify`, formData);
  return response.data;
};

// Extract API
export const getExtractedData = async (entityId: number): Promise<any> => {
  const response = await api.get(`/extract/${entityId}`);
  return response.data;
};

export const createAnnualReport = async (entityId: number, data: any): Promise<any> => {
  const response = await api.post(`/extract/${entityId}/annual-report`, data);
  return response.data;
};

export const updateAnnualReport = async (reportId: number, data: any): Promise<any> => {
  const response = await api.put(`/extract/annual-report/${reportId}`, data);
  return response.data;
};

export const createBorrowingProfile = async (entityId: number, data: any): Promise<any> => {
  const response = await api.post(`/extract/${entityId}/borrowing-profile`, data);
  return response.data;
};

export const updateBorrowingProfile = async (profileId: number, data: any): Promise<any> => {
  const response = await api.put(`/extract/borrowing-profile/${profileId}`, data);
  return response.data;
};

// Recommend API
export const getRecommendation = async (entityId: number): Promise<RecommendationData> => {
  const response = await api.post('/recommend', { entity_id: entityId });
  return response.data;
};

// Report API
export const getReportData = async (entityId: number): Promise<ReportData> => {
  const response = await api.get(`/report/${entityId}`);
  return response.data;
};

export const downloadPdfReport = async (entityId: number): Promise<Blob> => {
  const response = await api.get(`/report/${entityId}/pdf`, {
    responseType: 'blob',
  });
  return response.data;
};

export default api;
