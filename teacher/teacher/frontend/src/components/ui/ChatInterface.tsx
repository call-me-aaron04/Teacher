import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, StopCircle, Bot, User, Trash2, Wand2 } from 'lucide-react';
import { ChatMessage } from '../../types';
import { chatStream } from '../../api/client';

interface Props {
  subjectId?: string;
  subjectName?: string;
  customPrompt?: string;
}

export const ChatInterface: React.FC<Props> = ({ subjectId, subjectName, customPrompt }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [promptOverride, setPromptOverride] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { setMessages([]); setPromptOverride(''); }, [subjectId]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || streaming) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const assistantMsg: ChatMessage = { role: 'assistant', content: '' };
    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setInput('');
    setStreaming(true);
    abortRef.current = false;

    await chatStream({
      subject_id: subjectId,
      message: text,
      history: messages,
      custom_prompt: promptOverride || customPrompt,
      onChunk: (chunk) => {
        if (abortRef.current) return;
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      },
      onDone: () => setStreaming(false),
      onError: (err) => {
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'assistant', content: `❌ Error: ${err}` };
          return updated;
        });
        setStreaming(false);
      },
    });
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg2)' }}>
        <Bot size={18} color="var(--accent)" />
        <span style={{ fontWeight: 600 }}>{subjectName ? `Chat — ${subjectName}` : 'Global Chat'}</span>
        {!subjectName && <span style={{ fontSize: 12, color: 'var(--text2)' }}>(searches across all subjects)</span>}
        <div style={{ flex: 1 }} />
        <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setShowPrompt(p => !p)}>
          <Wand2 size={13} /> Prompt
        </button>
        {messages.length > 0 && (
          <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setMessages([])}>
            <Trash2 size={13} /> Clear
          </button>
        )}
      </div>

      {/* Prompt override bar */}
      {showPrompt && (
        <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg3)' }}>
          <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4 }}>Session prompt override (clears on page reload)</div>
          <textarea
            value={promptOverride}
            onChange={e => setPromptOverride(e.target.value)}
            placeholder={customPrompt || 'You are a helpful teacher…'}
            rows={2} style={{ resize: 'none', fontSize: 12 }}
          />
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: 80, color: 'var(--text2)' }}>
            <Bot size={40} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p style={{ fontSize: 15, fontWeight: 500 }}>Ask anything about your study material</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              {subjectName ? `Using resources from "${subjectName}"` : 'Searching across all subjects'}
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex', gap: 12, marginBottom: 20,
            flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg3)',
              border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} color="var(--accent)" />}
            </div>
            <div style={{
              maxWidth: '75%',
              background: msg.role === 'user' ? 'var(--accent-light)' : 'var(--bg2)',
              border: `1px solid ${msg.role === 'user' ? 'var(--accent)33' : 'var(--border)'}`,
              borderRadius: msg.role === 'user' ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
              padding: '10px 14px',
              fontSize: 14, lineHeight: 1.65,
            }}>
              {msg.role === 'assistant' && msg.content === '' && streaming
                ? <span style={{ color: 'var(--text2)' }}>▋</span>
                : <ReactMarkdown>{msg.content}</ReactMarkdown>
              }
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, background: 'var(--bg2)' }}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask a question… (Enter to send, Shift+Enter for newline)"
          rows={1}
          style={{ flex: 1, resize: 'none', maxHeight: 120, overflowY: 'auto', lineHeight: 1.5 }}
        />
        {streaming
          ? <button className="btn btn-danger" style={{ padding: '8px 14px' }} onClick={() => { abortRef.current = true; setStreaming(false); }}>
              <StopCircle size={16} />
            </button>
          : <button className="btn btn-primary" style={{ padding: '8px 14px' }} onClick={send} disabled={!input.trim()}>
              <Send size={15} />
            </button>
        }
      </div>
    </div>
  );
};
