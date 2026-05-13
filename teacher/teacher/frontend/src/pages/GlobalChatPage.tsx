import React from 'react';
import { ChatInterface } from '../components/ui/ChatInterface';

export const GlobalChatPage: React.FC = () => (
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
    <ChatInterface />
  </div>
);
