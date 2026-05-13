import React from 'react';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ToastItem { id: number; message: string; type: 'success' | 'error' | 'info'; }

export const ToastContainer: React.FC<{ toasts: ToastItem[] }> = ({ toasts }) => (
  <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
    {toasts.map(t => (
      <div key={t.id} className={`toast ${t.type}`}>
        {t.type === 'success' && <CheckCircle size={15} />}
        {t.type === 'error' && <AlertCircle size={15} />}
        {t.type === 'info' && <Info size={15} />}
        {t.message}
      </div>
    ))}
  </div>
);
