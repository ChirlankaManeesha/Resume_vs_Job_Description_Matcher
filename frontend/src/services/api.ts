import axios from 'axios';
import { MatchResult, JobComparisonResponse, HistoryItem, SampleDataset } from '../types';

const API_BASE = '/api';

const client = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
});

export const apiService = {
  // Check backend health
  async checkHealth() {
    try {
      const res = await client.get('/health');
      return res.data;
    } catch (err) {
      return { status: 'offline', database_connected: false };
    }
  },

  // Fetch sample datasets for 1-click test fill
  async getSamples(): Promise<SampleDataset> {
    const res = await client.get('/samples');
    return res.data;
  },

  // Analyze single Resume vs JD
  async analyzeMatch(formData: FormData): Promise<MatchResult> {
    const res = await client.post('/match/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  // Multi-job comparison
  async compareJobs(formData: FormData): Promise<JobComparisonResponse> {
    const res = await client.post('/jobs/compare', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  // History endpoints
  async getHistory(): Promise<HistoryItem[]> {
    const res = await client.get('/history');
    return res.data;
  },

  async getHistoryItem(id: number): Promise<MatchResult> {
    const res = await client.get(`/match/${id}`);
    return res.data;
  },

  async deleteHistoryItem(id: number): Promise<void> {
    await client.delete(`/history/${id}`);
  },

  // PDF Export
  async exportPdfReport(matchData: MatchResult): Promise<Blob> {
    const res = await client.post('/export-pdf', matchData, {
      responseType: 'blob',
    });
    return res.data;
  },
};
