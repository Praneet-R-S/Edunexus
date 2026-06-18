'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MessageSquare, Send, Search } from 'lucide-react';

const MOCK_CONTACTS = [
  { id: '1', name: 'Mr. Rajan K.', role: 'Class Teacher - English', status: 'online', avatar: 'RK' },
  { id: '2', name: 'Ms. Priya S.', role: 'Mathematics Teacher', status: 'away', avatar: 'PS' },
  { id: '3', name: 'Mr. Arjun N.', role: 'Science Teacher', status: 'offline', avatar: 'AN' },
];

const MOCK_MESSAGES = [
  { id: '1', sender: 'parent', content: 'Good morning Sir. I wanted to discuss Priya\'s progress in English. When would be a good time?', time: '10:30 AM', read: true },
  { id: '2', sender: 'teacher', content: 'Good morning Mrs. Meenakshi. Priya is doing well in English. We can discuss during the upcoming PTM on April 25th, or I am available tomorrow after 3 PM.', time: '10:45 AM', read: true },
  { id: '3', sender: 'parent', content: 'Thank you Sir. I will attend the PTM. Also, could you share the reading list for this term?', time: '11:00 AM', read: false },
];

export default function StudentChatPage() {
  const t = useTranslations();
  const [selectedContact, setSelectedContact] = useState(MOCK_CONTACTS[0]);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(MOCK_MESSAGES);

  const handleSend = () => {
    if (!message.trim()) return;
    setMessages([...messages, {
      id: Date.now().toString(), sender: 'parent', content: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), read: false,
    }]);
    setMessage('');
  };

  const statusColors: Record<string, string> = { online: '#43A047', away: '#FB8C00', offline: '#6B7094' };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><MessageSquare size={24} style={{ marginRight: '8px' }} />{t('chat.title')}</h1>
      </div>

      <div className="chat-container">
        {/* Contacts */}
        <div className="chat-sidebar">
          <div style={{ padding: 'var(--space-md)' }}>
            <div className="topnav-search" style={{ maxWidth: '100%' }}>
              <Search className="topnav-search-icon" size={14} />
              <input type="text" placeholder={t('common.search')} style={{ fontSize: '0.8125rem' }} />
            </div>
          </div>
          {MOCK_CONTACTS.map(c => (
            <div
              key={c.id}
              className={`chat-contact ${selectedContact.id === c.id ? 'active' : ''}`}
              onClick={() => setSelectedContact(c)}
            >
              <div style={{ position: 'relative' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--primary-400), var(--accent-teal))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 600, fontSize: '0.8125rem',
                }}>{c.avatar}</div>
                <span style={{
                  position: 'absolute', bottom: 0, right: 0, width: '10px', height: '10px',
                  borderRadius: '50%', background: statusColors[c.status],
                  border: '2px solid var(--bg-secondary)',
                }} />
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.name}</div>
                <div className="text-xs text-muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.role}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Chat Main */}
        <div className="chat-main">
          {/* Chat Header */}
          <div style={{
            padding: 'var(--space-md) var(--space-lg)',
            borderBottom: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
          }}>
            <div className="flex gap-md" style={{ alignItems: 'center' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, var(--primary-400), var(--accent-teal))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 600, fontSize: '0.8125rem',
              }}>{selectedContact.avatar}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedContact.name}</div>
                <div className="text-xs" style={{ color: statusColors[selectedContact.status] }}>
                  {t(`chat.${selectedContact.status}`)}
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`chat-bubble ${msg.sender === 'parent' ? 'sent' : 'received'}`}>
                <p>{msg.content}</p>
                <div style={{
                  fontSize: '0.6875rem', marginTop: '4px',
                  opacity: 0.7, textAlign: msg.sender === 'parent' ? 'right' : 'left',
                }}>{msg.time}</div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <input
              className="input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('chat.typeMessage')}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary btn-icon" onClick={handleSend}>
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
