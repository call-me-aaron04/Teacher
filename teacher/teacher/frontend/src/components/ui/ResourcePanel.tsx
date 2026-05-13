import React, { useState, useRef } from 'react';
import { Upload, Link, Trash2, FileText, PlayCircle, Globe, File } from 'lucide-react';
import { Resource } from '../../types';
import { uploadFile, addURL, deleteResource } from '../../api/client';

interface Props {
  subjectId: string;
  resources: Resource[];
  onRefresh: () => void;
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const ResourcePanel: React.FC<Props> = ({ subjectId, resources, onRefresh, toast }) => {
  const [urlInput, setUrlInput] = useState('');
  const [urlType, setUrlType] = useState<'youtube' | 'web'>('web');
  const [uploading, setUploading] = useState(false);
  const [addingUrl, setAddingUrl] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        await uploadFile(subjectId, file);
        toast(`✓ Ingested "${file.name}"`, 'success');
      }
      onRefresh();
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleAddUrl = async () => {
    if (!urlInput.trim()) return;
    setAddingUrl(true);
    try {
      await addURL(subjectId, urlInput.trim(), urlType);
      toast(`✓ Added ${urlType === 'youtube' ? 'YouTube video' : 'web page'}`, 'success');
      setUrlInput('');
      onRefresh();
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Failed to add URL', 'error');
    } finally {
      setAddingUrl(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await deleteResource(id);
      toast(`Removed "${name}"`, 'success');
      onRefresh();
    } catch {
      toast('Delete failed', 'error');
    }
  };

  const typeIcon = (type: string) => {
    if (type === 'youtube') return <PlayCircle size={13} />;
    if (type === 'web') return <Globe size={13} />;
    if (type === 'pdf') return <File size={13} />;
    return <FileText size={13} />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* File drop zone */}
      <div
        onClick={() => fileRef.current?.click()}
        style={{
          border: '2px dashed var(--border)', borderRadius: 'var(--radius)',
          padding: '28px 20px', textAlign: 'center', cursor: 'pointer',
          transition: 'border-color 0.2s',
        }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
      >
        <input ref={fileRef} type="file" multiple accept=".pdf,.txt,.md" style={{ display: 'none' }} onChange={handleFileUpload} />
        {uploading
          ? <><div className="spinner" style={{ margin: '0 auto 8px' }} /><p style={{ color: 'var(--text2)' }}>Ingesting…</p></>
          : <><Upload size={22} color="var(--text2)" style={{ marginBottom: 8 }} />
              <p style={{ color: 'var(--text2)', fontSize: 13 }}>Drop or click to upload <strong>.pdf .txt .md</strong></p></>
        }
      </div>

      {/* URL input */}
      <div style={{ display: 'flex', gap: 8 }}>
        <select value={urlType} onChange={e => setUrlType(e.target.value as any)} style={{ width: 120, flexShrink: 0 }}>
          <option value="web">🌐 Web</option>
          <option value="youtube">▶ YouTube</option>
        </select>
        <input
          value={urlInput}
          onChange={e => setUrlInput(e.target.value)}
          placeholder={urlType === 'youtube' ? 'https://youtube.com/watch?v=...' : 'https://example.com/article'}
          onKeyDown={e => e.key === 'Enter' && handleAddUrl()}
          style={{ flex: 1 }}
        />
        <button className="btn btn-primary" onClick={handleAddUrl} disabled={addingUrl || !urlInput.trim()} style={{ flexShrink: 0 }}>
          {addingUrl ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Link size={14} />}
          Add
        </button>
      </div>

      {/* Resource list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 340, overflowY: 'auto' }}>
        {resources.length === 0 && (
          <p style={{ color: 'var(--text2)', fontSize: 13, padding: '8px 0' }}>No resources yet. Add files or URLs above.</p>
        )}
        {resources.map(r => (
          <div key={r.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--bg3)', borderRadius: 8, padding: '8px 12px',
          }}>
            <span className={`badge badge-${r.type}`}>{typeIcon(r.type)} {r.type}</span>
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }} title={r.name}>{r.name}</span>
            <span style={{ color: 'var(--text2)', fontSize: 11, whiteSpace: 'nowrap' }}>{r.chunk_count} chunks</span>
            <button className="btn btn-danger" style={{ padding: '3px 8px' }} onClick={() => handleDelete(r.id, r.name)}>
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
