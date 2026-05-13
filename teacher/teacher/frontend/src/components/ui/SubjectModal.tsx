import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Subject } from '../../types';

interface Props {
  subject?: Subject | null;
  onSave: (data: { name: string; description: string; custom_prompt: string }) => void;
  onClose: () => void;
}

export const SubjectModal: React.FC<Props> = ({ subject, onSave, onClose }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');

  useEffect(() => {
    if (subject) {
      setName(subject.name);
      setDescription(subject.description);
      setCustomPrompt(subject.custom_prompt);
    }
  }, [subject]);

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), description: description.trim(), custom_prompt: customPrompt.trim() });
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000a', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }} onClick={onClose}>
      <div className="card" style={{ width: 480, boxShadow: 'var(--shadow)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontWeight: 600 }}>{subject ? 'Edit Subject' : 'New Subject'}</h3>
          <button className="btn btn-ghost" style={{ padding: '4px 8px' }} onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, color: 'var(--text2)' }}>Subject Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Machine Learning" required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, color: 'var(--text2)' }}>Description</label>
            <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description…" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, color: 'var(--text2)' }}>
              Custom System Prompt <span style={{ color: 'var(--text2)' }}>(optional — overrides default)</span>
            </label>
            <textarea
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              placeholder="You are an expert tutor for this subject. Be concise and use examples…"
              rows={4}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {subject ? 'Save Changes' : 'Create Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
