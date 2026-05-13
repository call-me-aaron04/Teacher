import React, { useEffect, useState } from 'react';
import { Save, RefreshCw, Settings as SettingsIcon } from 'lucide-react';
import { Settings } from '../types';
import { getSettings, updateSettings, getModels } from '../api/client';

interface Props { toast: (msg: string, type?: any) => void; }

export const SettingsPage: React.FC<Props> = ({ toast }) => {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const s = await getSettings();
      setSettings(s);
    } catch { toast('Failed to load settings', 'error'); }
  };

  const fetchModels = async () => {
    setLoadingModels(true);
    try {
      const r = await getModels();
      setModels(r.models);
      if (!r.models.length) toast('No models found. Is Ollama running?', 'error');
    } catch { toast('Cannot reach Ollama', 'error'); }
    finally { setLoadingModels(false); }
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await updateSettings(settings);
      toast('Settings saved', 'success');
    } catch { toast('Save failed', 'error'); }
    finally { setSaving(false); }
  };

  const field = (key: keyof Settings, label: string, type = 'text', help?: string) => (
    <div key={key}>
      <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: 'var(--text2)' }}>{label}</label>
      <input
        type={type}
        value={(settings as any)?.[key] ?? ''}
        onChange={e => setSettings(prev => prev ? { ...prev, [key]: type === 'number' ? Number(e.target.value) : e.target.value } : prev)}
      />
      {help && <p style={{ fontSize: 11, color: 'var(--text2)', marginTop: 3 }}>{help}</p>}
    </div>
  );

  if (!settings) return <div style={{ padding: 24, color: 'var(--text2)' }}>Loading…</div>;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <SettingsIcon size={20} color="var(--accent)" />
          <h2 style={{ fontWeight: 700, fontSize: 18 }}>Settings</h2>
        </div>

        {/* Ollama section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h4 style={{ fontWeight: 600, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>🤖 Ollama</h4>
          {field('ollama_base_url', 'Ollama Base URL')}
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: 'var(--text2)' }}>Chat Model</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {models.length > 0
                ? <select value={settings.ollama_model} onChange={e => setSettings(s => s ? { ...s, ollama_model: e.target.value } : s)} style={{ flex: 1 }}>
                    {models.map(m => <option key={m}>{m}</option>)}
                  </select>
                : <input value={settings.ollama_model} onChange={e => setSettings(s => s ? { ...s, ollama_model: e.target.value } : s)} style={{ flex: 1 }} placeholder="e.g. llama3.2" />
              }
              <button className="btn btn-ghost" onClick={fetchModels} disabled={loadingModels} style={{ flexShrink: 0 }}>
                {loadingModels ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <RefreshCw size={14} />} Load
              </button>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text2)', marginTop: 3 }}>Click Load to fetch available models from Ollama</p>
          </div>
          {field('ollama_embed_model', 'Embedding Model', 'text', 'Recommended: nomic-embed-text. Run: ollama pull nomic-embed-text')}
        </div>

        {/* Chunking section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h4 style={{ fontWeight: 600, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>✂️ Chunking</h4>
          {field('chunk_size', 'Chunk Size (tokens)', 'number', 'Larger = more context per chunk. Default: 1000')}
          {field('chunk_overlap', 'Chunk Overlap', 'number', 'Overlap between chunks to preserve context. Default: 200')}
          {field('top_k', 'Top K Results', 'number', 'Number of chunks retrieved per query. Default: 5')}
        </div>

        <button className="btn btn-primary" onClick={save} disabled={saving} style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
          {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Save size={15} />}
          Save Settings
        </button>
      </div>
    </div>
  );
};
