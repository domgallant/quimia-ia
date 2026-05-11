import { useState, useRef, useEffect } from 'react';
import { Search, AlertCircle, RotateCcw } from 'lucide-react';
import MessageCard from '../MessageCard';
import LoadingState from '../LoadingState';
import EmptyState from '../EmptyState';
import PythonRunner from '../PythonRunner';
import { parseResponse } from '../../utils/parseResponse';

export default function VerifyMode({ category }) {
  const [code, setCode] = useState('');
  const [context, setContext] = useState('');
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [result]);

  const handleVerify = async () => {
    if (!code.trim() || status === 'loading') return;

    setStatus('loading');
    setErrorMsg('');
    setResult(null);

    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 55000);

    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          context: context.trim() || undefined,
          category: category?.name || 'Problema Livre',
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
      setResult(sections);
      setStatus('idle');

    } catch (err) {
      clearTimeout(abortTimer);
      if (err.name === 'AbortError') {
        setErrorMsg('O Claude está demorando muito (>55s). Tente novamente.');
      } else {
        setErrorMsg(err.message || 'Erro de conexão.');
      }
      setStatus('error');
    }
  };

  // Extraire le code corrigé de la section CORRECAO
  const correctedSection = result?.find(s => s.type === 'CORRECAO');
  let correctedCode = null;
  if (correctedSection) {
    const fenceMatch = correctedSection.content.match(/^\s*```(?:python|py)?\r?\n([\s\S]*?)\r?\n?```\s*$/i);
    correctedCode = fenceMatch ? fenceMatch[1] : correctedSection.content.trim();
  }

  const isEmpty = !result && status === 'idle' && !code.trim();

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">

          {/* Code editor section */}
          <div className="bg-card rounded-lg border border-gray-800 mb-6 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-gray-800/50 border-b border-gray-700">
              <span className="text-xs text-muted font-mono">Seu código Python</span>
              <span className="text-xs text-muted">{code.length} caracteres</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={`# Cole seu código Python aqui...\nimport numpy as np\n\n# Exemplo:\n# x = np.linspace(0, 10, 100)\n# ...`}
              spellCheck={false}
              className="w-full bg-code-bg text-ink font-mono text-sm p-4 resize-none focus:outline-none placeholder:text-muted/50 min-h-[250px]"
              style={{ tabSize: 4 }}
            />
          </div>

          {/* Context (optional) */}
          <div className="mb-4">
            <label className="text-muted text-xs font-semibold uppercase tracking-wider block mb-2">
              Contexto (opcional) — O que esse código deveria fazer?
            </label>
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Ex: Esse código calcula a conversão de um reator CSTR para uma reação de segunda ordem..."
              rows={2}
              className="w-full bg-card border border-gray-700 rounded-lg px-4 py-2.5 text-ink text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none transition-all duration-200"
            />
          </div>

          {/* Verify button */}
          <button
            onClick={handleVerify}
            disabled={!code.trim() || status === 'loading'}
            className="w-full px-5 py-3 bg-primary rounded-lg text-white font-medium text-sm hover:bg-primary/80 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 mb-6"
          >
            <Search size={16} />
            Verificar código
          </button>

          {/* Run original code */}
          {code.trim() && (
            <div className="mb-6">
              <p className="text-muted text-xs font-semibold uppercase tracking-wider mb-2">Executar seu código original</p>
              <PythonRunner code={code.trim()} />
            </div>
          )}

          {/* Loading */}
          {status === 'loading' && <LoadingState />}

          {/* Error */}
          {status === 'error' && (
            <div className="bg-error/10 border border-error/30 rounded-lg p-4 flex items-start gap-3 animate-fade-in-up mb-4">
              <AlertCircle className="text-error shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <p className="text-error text-sm font-semibold">Erro</p>
                <p className="text-error/80 text-sm mt-1">{errorMsg}</p>
              </div>
              <button onClick={handleVerify} className="text-error hover:text-error/80 transition-colors p-1">
                <RotateCcw size={16} />
              </button>
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="space-y-3 animate-fade-in-up">
              {result.map((section, i) => (
                <MessageCard key={i} type={section.type} content={section.content} />
              ))}

              {/* Run corrected code side by side */}
              {correctedCode && (
                <div className="mt-4">
                  <p className="text-muted text-xs font-semibold uppercase tracking-wider mb-2">
                    Executar código corrigido
                  </p>
                  <PythonRunner code={correctedCode} />
                </div>
              )}

              <div ref={resultRef} />
            </div>
          )}

          {isEmpty && <EmptyState mode="verify" />}
        </div>
      </div>
    </div>
  );
}
