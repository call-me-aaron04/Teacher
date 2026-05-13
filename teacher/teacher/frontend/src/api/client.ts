import axios from 'axios';
import { Subject, Resource, Settings } from '../types';

const api = axios.create({ baseURL: 'http://localhost:8000/api' });

// ── Subjects ──────────────────────────────────────────────────────────────────
export const getSubjects = () => api.get<Subject[]>('/subjects/').then(r => r.data);
export const createSubject = (data: Partial<Subject>) => api.post<Subject>('/subjects/', data).then(r => r.data);
export const updateSubject = (id: string, data: Partial<Subject>) => api.put<Subject>(`/subjects/${id}`, data).then(r => r.data);
export const deleteSubject = (id: string) => api.delete(`/subjects/${id}`);

// ── Resources ────────────────────────────────────────────────────────────────
export const getResources = (subject_id?: string) =>
  api.get<Resource[]>('/resources/', { params: subject_id ? { subject_id } : {} }).then(r => r.data);

export const uploadFile = (subject_id: string, file: File) => {
  const fd = new FormData();
  fd.append('subject_id', subject_id);
  fd.append('file', file);
  return api.post<Resource>('/resources/upload', fd).then(r => r.data);
};

export const addURL = (subject_id: string, url: string, type: 'youtube' | 'web') =>
  api.post<Resource>('/resources/url', { subject_id, url, type }).then(r => r.data);

export const deleteResource = (id: string) => api.delete(`/resources/${id}`);

// ── Settings ─────────────────────────────────────────────────────────────────
export const getSettings = () => api.get<Settings>('/settings/').then(r => r.data);
export const updateSettings = (data: Partial<Settings>) => api.put<Settings>('/settings/', data).then(r => r.data);
export const getModels = () => api.get<{ models: string[] }>('/settings/models').then(r => r.data);

// ── Chat streaming ────────────────────────────────────────────────────────────
export interface ChatStreamParams {
  subject_id?: string;
  message: string;
  history: { role: string; content: string }[];
  custom_prompt?: string;
  onChunk: (chunk: string) => void;
  onDone: () => void;
  onError: (err: string) => void;
}

export async function chatStream(params: ChatStreamParams) {
  const { subject_id, message, history, custom_prompt, onChunk, onDone, onError } = params;
  try {
    const response = await fetch('http://localhost:8000/api/chat/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject_id: subject_id || null, message, history, custom_prompt }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const raw = line.slice(5).trim();
        if (raw === '[DONE]') { onDone(); return; }
        try {
          const data = JSON.parse(raw);
          if (data.error) { onError(data.error); return; }
          if (data.content) onChunk(data.content);
        } catch {}
      }
    }
    onDone();
  } catch (err: any) {
    onError(err.message);
  }
}
