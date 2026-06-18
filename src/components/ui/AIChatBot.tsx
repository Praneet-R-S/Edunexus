'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Trash2, ChevronDown } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  canExpand?: boolean;
  expanded?: boolean;
}

interface AIChatBotProps {
  subject?: string;
  chapter?: string;
  topic?: string;
}

const quickQuestions = [
  'Summarise this topic',
  'Explain the formula',
  'Give 3 important points',
];

export default function AIChatBot({ subject, chapter, topic }: AIChatBotProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { id: `u_${Date.now()}`, role: 'user', text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text.trim(), subject, chapter, topic }),
      });
      const data = await res.json();

      const aiMsg: Message = {
        id: `a_${Date.now()}`,
        role: 'ai',
        text: data.success ? data.data.answer : 'Sorry, I could not process your question. Please try again.',
        canExpand: data.data?.canExpand,
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      setMessages(prev => [...prev, { id: `e_${Date.now()}`, role: 'ai', text: 'Connection error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = async (type: string, originalText: string) => {
    const prompt = type === 'detail' ? `Explain in more detail: ${originalText.slice(0, 100)}` : `Give one example for: ${originalText.slice(0, 100)}`;
    await sendMessage(prompt);
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <>
      {/* Floating Action Button */}
      {!open && (
        <button className="ai-chat-fab" onClick={() => setOpen(true)} title="Ask Doubt (AI)">
          <Sparkles size={20} />
          <span className="ai-chat-fab-label">Ask Doubt</span>
        </button>
      )}

      {/* Chat Panel */}
      {open && (
        <div className="ai-chat-panel">
          {/* Header */}
          <div className="ai-chat-header">
            <div>
              <h3 className="ai-chat-title">
                <Sparkles size={16} /> Ask your doubt
              </h3>
              <p className="ai-chat-subtitle">Get a precise answer based on your lesson</p>
            </div>
            <div className="flex gap-sm">
              {messages.length > 0 && (
                <button className="ai-chat-icon-btn" onClick={clearChat} title="Clear chat">
                  <Trash2 size={16} />
                </button>
              )}
              <button className="ai-chat-icon-btn" onClick={() => setOpen(false)} title="Close">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Context chips */}
          {(subject || chapter || topic) && (
            <div className="ai-chat-context">
              {subject && <span className="ai-chat-chip">{subject}</span>}
              {chapter && <span className="ai-chat-chip">{chapter}</span>}
              {topic && <span className="ai-chat-chip">{topic}</span>}
            </div>
          )}

          {/* Messages */}
          <div className="ai-chat-messages">
            {messages.length === 0 && !loading && (
              <div className="ai-chat-empty">
                <Sparkles size={32} style={{ color: 'var(--primary-400)', marginBottom: '12px' }} />
                <p style={{ fontWeight: 600, marginBottom: '4px' }}>Hi! I&apos;m your AI study assistant</p>
                <p className="text-sm text-muted">Ask me anything about your lessons. I&apos;ll give you short, precise answers.</p>
                <div className="ai-chat-quick-actions" style={{ marginTop: '16px' }}>
                  {quickQuestions.map(q => (
                    <button key={q} className="ai-chat-quick-btn" onClick={() => sendMessage(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map(msg => (
              <div key={msg.id} className={`ai-chat-bubble ${msg.role}`}>
                <div className="ai-chat-bubble-avatar">
                  {msg.role === 'user' ? '🧑‍🎓' : '🤖'}
                </div>
                <div className="ai-chat-bubble-content">
                  <div className="ai-chat-bubble-text" dangerouslySetInnerHTML={{
                    __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')
                  }} />
                  {msg.role === 'ai' && msg.canExpand && (
                    <div className="ai-chat-follow-ups">
                      <button className="ai-chat-follow-btn" onClick={() => handleFollowUp('detail', msg.text)}>
                        Explain more
                      </button>
                      <button className="ai-chat-follow-btn" onClick={() => handleFollowUp('example', msg.text)}>
                        Give example
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="ai-chat-bubble ai">
                <div className="ai-chat-bubble-avatar">🤖</div>
                <div className="ai-chat-bubble-content">
                  <div className="ai-chat-typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick questions (when there are messages) */}
          {messages.length > 0 && (
            <div className="ai-chat-quick-bar">
              {quickQuestions.map(q => (
                <button key={q} className="ai-chat-quick-btn small" onClick={() => sendMessage(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="ai-chat-input-area">
            <textarea
              className="ai-chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
              placeholder="Type your question..."
              rows={1}
              disabled={loading}
            />
            <button className="ai-chat-send-btn" onClick={() => sendMessage(input)} disabled={!input.trim() || loading}>
              <Send size={18} />
            </button>
          </div>

          {/* Disclaimer */}
          <div className="ai-chat-disclaimer">
            AI suggestions may contain mistakes. Please verify with your teacher.
          </div>
        </div>
      )}
    </>
  );
}
