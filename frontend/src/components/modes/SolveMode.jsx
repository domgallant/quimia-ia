import { useState, useRef, useEffect } from 'react';
import { Send, AlertCircle, RotateCcw } from 'lucide-react';
import MessageCard from '../MessageCard';
import LoadingState from '../LoadingState';
import EmptyState from '../EmptyState';
import { parseResponse } from '../../utils/parseResponse';

export default function SolveMode({ category, onSolved }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  const handleSubmit = async (problemText) => {
    const problem = problemText || input.trim();
    if (!problem || status === 'loading') return;

    setInput('');
    setStatus('loading');
    setErrorMsg('');

    const userMsg = { role: 'user', content: problem, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);

    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 55000);

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem,
          category: category?.name || 'Problema Livre',
          history,
        }),
        signal: controller.signal,
      });

      clearTimeout(abortTimer);

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Erro ${res.status}`);
      }

      const data = await res.json();
      const sections = parseResponse(data.content);

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.content,
        timestamp: Date.now(),
        sections,
      }]);
      setStatus('idle');

      if (sections.some(s => s.type === 'CONCEITO')) onSolved?.();

    } catch (err) {
      clearTimeout(abortTimer);
      if (err.name === 'AbortError') {
        setErrorMsg('O Claude está demorando muito (>55s). Tente novamente.');
      } else {
        setErrorMsg(err.message || 'Erro de conexão. Verifique se o backend está rodando.');
      }
      setStatus('error');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleRetry = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      setMessages(prev => prev.slice(0, -1));
      handleSubmit(lastUserMsg.content);
    }
  };

  const isEmpty = messages.length === 0 && status === 'idle';

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        {isEmpty ? (
          <EmptyState mode="solve" onSelectExample={(text) => handleSubmit(text)} />
        ) : (
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((msg, i) => (
              <div key={i}>
                {msg.role === 'user' ? (
                  <div className="flex justify-end mb-4">
                    <div className="bg-primary/20 border border-primary/30 rounded-lg px-4 py-3 max-w-[80%]">
                      <p className="text-ink text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 mb-4">
                    {msg.sections?.map((section, j) => (
                      <MessageCard key={j} type={section.type} content={section.content} />
                    ))}
                  </div>
                )}
              </div>
            ))}
            {status === 'loading' && <LoadingState />}
            {status === 'error' && (
              <div className="bg-error/10 border border-error/30 rounded-lg p-4 flex items-start gap-3 animate-fade-in-up">
                <AlertCircle className="text-error shrink-0 mt-0.5" size={18} />
                <div className="flex-1">
                  <p className="text-error text-sm font-semibold">Erro</p>
                  <p className="text-error/80 text-sm mt-1">{errorMsg}</p>
                </div>
                <button onClick={handleRetry} className="text-error hover:text-error/80 transition-colors p-1">
                  <RotateCcw size={16} />
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-gray-800 bg-bg p-4">
        <div className="max-w-3xl mx-auto flex gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Cole o enunciado do problema aqui..."
            rows={1}
            className="flex-1 bg-card border border-gray-700 rounded-lg px-4 py-3 text-ink text-sm font-body placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none min-h-[44px] max-h-[200px] transition-all duration-200"
          />
          <button
            onClick={() => handleSubmit()}
            disabled={!input.trim() || status === 'loading'}
            className="px-5 py-3 bg-primary rounded-lg text-white font-medium text-sm hover:bg-primary/80 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 shrink-0"
          >
            <Send size={16} />
            Resolver
          </button>
        </div>
      </div>
    </div>
  );
}
