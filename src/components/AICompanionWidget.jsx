import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Bot, User, Trash2, HeartHandshake } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

export function AICompanionWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello, I'm PulseBot, your compassionate mental wellness AI companion. I'm here to listen without judgment, offer grounding techniques, or help you reframe difficult thoughts. How are you feeling right now?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (customText = null) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    const newMessages = [...messages, { role: 'user', content: textToSend }];
    setMessages(newMessages);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const res = await api.chatWithAI(newMessages);
      if (res.data?.reply) {
        setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }]);
      }
    } catch {
      toast.error('Could not reach PulseBot right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Chat cleared. I'm here whenever you'd like to share or reflect."
      }
    ]);
  };

  const quickPrompts = [
    "I'm feeling very overwhelmed",
    "Guide me through a 2-minute breathing exercise",
    "Help me reframe an anxious thought",
    "I'm having trouble sleeping tonight"
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2.5 px-4 py-3 rounded-full gradient-bg text-white shadow-xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-brand-500/30"
            aria-label="Open AI Mental Wellness Companion"
          >
            <div className="relative">
              <Sparkles size={20} className="animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white dark:border-gray-900" />
            </div>
            <span className="font-semibold text-sm">PulseBot AI</span>
          </button>
        )}
      </div>

      {/* Chat Window Modal / Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[420px] h-[580px] max-h-[85vh] glass-card flex flex-col rounded-3xl shadow-2xl border border-[var(--color-border)] animate-slide-up overflow-hidden">
          {/* Header */}
          <div className="p-4 gradient-bg text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                <Bot size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm tracking-wide">PulseBot Companion</h3>
                  <span className="text-[10px] bg-white/25 px-2 py-0.5 rounded-full font-medium">Groq AI</span>
                </div>
                <p className="text-xs text-white/80 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-ping" />
                  Compassionate Listening
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                className="p-1.5 rounded-xl hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                title="Clear conversation"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                title="Close chat"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-2 bg-brand-50/70 dark:bg-brand-950/40 border-b border-[var(--color-border)] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="whitespace-nowrap px-2.5 py-1 text-xs rounded-lg bg-white dark:bg-gray-800 text-[var(--color-text)] border border-[var(--color-border)] hover:border-brand-500 hover:text-brand-500 transition-colors shadow-sm"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[var(--color-bg)]">
            {messages.map((m, i) => {
              const isUser = m.role === 'user';
              return (
                <div key={i} className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl gradient-bg flex-shrink-0 flex items-center justify-center text-white shadow-sm">
                      <Bot size={16} />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'gradient-bg text-white rounded-tr-none shadow-md shadow-brand-500/20'
                        : 'bg-gray-100 dark:bg-gray-800/80 text-[var(--color-text)] rounded-tl-none border border-[var(--color-border)]'
                    }`}
                  >
                    {m.content}
                  </div>
                  {isUser && (
                    <div className="w-8 h-8 rounded-xl bg-gray-200 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center text-[var(--color-text)] shadow-sm">
                      <User size={16} />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-8 h-8 rounded-xl gradient-bg flex items-center justify-center text-white">
                  <Bot size={16} />
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 border border-[var(--color-border)] rounded-tl-none flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[var(--color-bg)] border-t border-[var(--color-border)] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Share what's on your mind..."
              className="flex-1 input-base py-2.5 px-3.5 text-sm rounded-2xl"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-2xl gradient-bg text-white hover:opacity-95 disabled:opacity-50 transition-opacity shadow-md shadow-brand-500/20"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
