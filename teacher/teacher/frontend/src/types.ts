export interface Subject {
  id: string;
  name: string;
  description: string;
  custom_prompt: string;
  created_at: string;
}

export interface Resource {
  id: string;
  subject_id: string;
  name: string;
  type: 'pdf' | 'txt' | 'md' | 'youtube' | 'web';
  source: string;
  chunk_count: number;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface Settings {
  ollama_base_url: string;
  ollama_model: string;
  ollama_embed_model: string;
  chroma_persist_dir: string;
  chunk_size: number;
  chunk_overlap: number;
  top_k: number;
}
