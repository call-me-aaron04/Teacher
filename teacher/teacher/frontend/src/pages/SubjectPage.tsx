import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, MessageSquare, BookOpen } from 'lucide-react';
import { Subject, Resource } from '../types';
import { getResources, deleteSubject } from '../api/client';
import { ResourcePanel } from '../components/ui/ResourcePanel';
import { ChatInterface } from '../components/ui/ChatInterface';
import { SubjectModal } from '../components/ui/SubjectModal';
import { updateSubject } from '../api/client';

interface Props {
  subjects: Subject[];
  onRefresh: () => void;
  toast: (msg: string, type?: any) => void;
}

export const SubjectPage: React.FC<Props> = ({ subjects, onRefresh, toast }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const subject = subjects.find(s => s.id === id);
  const [resources, setResources] = useState<Resource[]>([]);
  const [tab, setTab] = useState<'resources' | 'chat'>('resources');
  const [editing, setEditing] = useState(false);

  useEffect(() => { if (id) fetchResources(); }, [id]);

  const fetchResources = async () => {
    if (!id) return;
    try { setResources(await getResources(id)); } catch {}
  };

  const handleDelete = async () => {
    if (!subject || !window.confirm(`Delete subject "${subject.name}" and all its resources?`)) return;
    try {
      await deleteSubject(subject.id);
      toast(`Deleted "${subject.name}"`, 'success');
      onRefresh();
      navigate('/chat');
    } catch { toast('Delete failed', 'error'); }
  };

  const handleSaveEdit = async (data: any) => {
    if (!subject) return;
    await updateSubject(subject.id, data);
    toast('Subject updated', 'success');
    setEditing(false);
    onRefresh();
  };

  if (!subject) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}>
      Subject not found
    </div>
  );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Subject header */}
      <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg2)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <BookOpen size={18} color="var(--accent)" />
        <div style={{ flex: 1 }}>
          <h2 style={{ fontWeight: 700, fontSize: 16 }}>{subject.name}</h2>
          {subject.description && <p style={{ color: 'var(--text2)', fontSize: 12 }}>{subject.description}</p>}
        </div>
        <button className="btn btn-ghost" style={{ padding: '5px 10px' }} onClick={() => setEditing(true)}>
          <Edit2 size={13} /> Edit
        </button>
        <button className="btn btn-danger" style={{ padding: '5px 10px' }} onClick={handleDelete}>
          <Trash2 size={13} /> Delete
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', background: 'var(--bg2)', padding: '0 24px' }}>
        {(['resources', 'chat'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '10px 18px', fontSize: 13, fontWeight: 500,
            color: tab === t ? 'var(--accent)' : 'var(--text2)',
            borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
            marginBottom: -1, background: 'none', display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {t === 'resources' ? <><BookOpen size={14} /> Resources ({resources.length})</> : <><MessageSquare size={14} /> Chat</>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {tab === 'resources' ? (
          <div style={{ padding: 24, overflowY: 'auto', height: '100%' }}>
            <ResourcePanel subjectId={subject.id} resources={resources} onRefresh={fetchResources} toast={toast} />
          </div>
        ) : (
          <ChatInterface subjectId={subject.id} subjectName={subject.name} customPrompt={subject.custom_prompt} />
        )}
      </div>

      {editing && <SubjectModal subject={subject} onSave={handleSaveEdit} onClose={() => setEditing(false)} />}
    </div>
  );
};
