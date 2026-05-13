import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, MessageSquare, Globe, Settings, Plus, GraduationCap } from 'lucide-react';
import { Subject } from '../../types';

interface Props {
  subjects: Subject[];
  onNewSubject: () => void;
}

export const Sidebar: React.FC<Props> = ({ subjects, onNewSubject }) => {
  const navigate = useNavigate();

  return (
    <aside style={{
      width: 240, minHeight: '100vh', background: 'var(--bg2)',
      borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
      padding: '0', flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 12px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <GraduationCap size={18} color="#fff" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.02em' }}>Teacher</div>
          <div style={{ fontSize: 11, color: 'var(--text2)' }}>RAG Study Assistant</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '12px 8px', flex: 1, overflowY: 'auto' }}>
        <NavItem to="/chat" icon={<Globe size={15} />} label="Global Chat" />
        <NavItem to="/settings" icon={<Settings size={15} />} label="Settings" />

        <div style={{ margin: '16px 8px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Subjects</span>
          <button className="btn btn-ghost" style={{ padding: '3px 8px', fontSize: 12 }} onClick={onNewSubject}>
            <Plus size={13} /> New
          </button>
        </div>

        {subjects.length === 0 && (
          <div style={{ padding: '8px 12px', color: 'var(--text2)', fontSize: 12 }}>No subjects yet</div>
        )}
        {subjects.map(s => (
          <NavLink key={s.id} to={`/subject/${s.id}`}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 12px', borderRadius: 8, marginBottom: 2,
              color: isActive ? 'var(--accent)' : 'var(--text2)',
              background: isActive ? 'var(--accent-light)' : 'transparent',
              fontSize: 13, fontWeight: 500, transition: 'all 0.15s',
              textDecoration: 'none',
            })}>
            <BookOpen size={14} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => (
  <NavLink to={to} style={({ isActive }) => ({
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '8px 12px', borderRadius: 8, marginBottom: 2,
    color: isActive ? 'var(--accent)' : 'var(--text2)',
    background: isActive ? 'var(--accent-light)' : 'transparent',
    fontSize: 13, fontWeight: 500, transition: 'all 0.15s',
    textDecoration: 'none',
  })}>
    {icon} {label}
  </NavLink>
);
