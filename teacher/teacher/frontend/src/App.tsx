import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Subject } from './types';
import { getSubjects, createSubject, updateSubject } from './api/client';
import { Sidebar } from './components/layout/Sidebar';
import { SubjectModal } from './components/ui/SubjectModal';
import { ToastContainer } from './components/ui/Toast';
import { SubjectPage } from './pages/SubjectPage';
import { GlobalChatPage } from './pages/GlobalChatPage';
import { SettingsPage } from './pages/SettingsPage';
import { useToast } from './hooks/useToast';
import './index.css';

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showNew, setShowNew] = useState(false);
  const { toasts, show: toast } = useToast();

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    try { setSubjects(await getSubjects()); } catch {}
  };

  const handleCreateSubject = async (data: any) => {
    try {
      await createSubject(data);
      toast(`Created "${data.name}"`, 'success');
      setShowNew(false);
      fetchSubjects();
    } catch { toast('Failed to create subject', 'error'); }
  };

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar subjects={subjects} onNewSubject={() => setShowNew(true)} />
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: '100vh' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/chat" replace />} />
            <Route path="/chat" element={<GlobalChatPage />} />
            <Route path="/subject/:id" element={
              <SubjectPage subjects={subjects} onRefresh={fetchSubjects} toast={toast} />
            } />
            <Route path="/settings" element={<SettingsPage toast={toast} />} />
          </Routes>
        </main>
      </div>
      {showNew && <SubjectModal onSave={handleCreateSubject} onClose={() => setShowNew(false)} />}
      <ToastContainer toasts={toasts} />
    </BrowserRouter>
  );
}
