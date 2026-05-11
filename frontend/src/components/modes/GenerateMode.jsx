import { useState, useRef, useEffect } from 'react';
import { Sparkles, RefreshCw, Eye, EyeOff, AlertCircle } from 'lucide-react';
import MessageCard from '../MessageCard';
import LoadingState from '../LoadingState';
import EmptyState from '../EmptyState';
import { parseResponse } from '../../utils/parseResponse';

const DIFFICULTIES = [
  { id: 'Básico', label: 'Básico', desc: '1 conceito, cálculo direto' },
  { id: 'Intermediário', label: 'Intermediário', desc: '2-3 conceitos combinados' },
  { id: 'Avançado', label: 'Avançado', desc: 'Multi-etapas, iterações' },
  { id: 'Nível concurso', label: 'Nível concurso', desc: 'Com pegadinhas' },
];

const EXAM_STYLES = [
  { id: 'none', label: 'Sem estilo específico' },
  { id: 'UNICAMP', label: 'UNICAMP' },
  { id: 'USP', label: 'USP' },
  { id: 'ITA', label: 'ITA' },
  { id: 'ENEM', label: 'ENEM' },
  { id: 'Concurso público', label: 'Concurso público' },
];

export default function GenerateMode({ category, onSolved }) {
  const [difficulty, setDifficulty] = useState('Intermediário');
  const [examStyle, setExamStyle] = useState('none');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const [showSolution, setShowSolution] = useState(false);
  const resultRef = useRef(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [result, showSolution]);

  const handleGenerate = async () => {
    setStatus('loading');
    setErrorMsg('');
    setResult(null);
    setShowSolution(false);

    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 55000);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: category?.name || 'Problema Livre',
          difficulty,
          examStyle,
          topic: topic.trim() || undefined,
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
      onSolved?.();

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

  const problemSections = result?.filter(s =>
    ['ENUNCIADO', 'DADOS', 'DICA'].includes(s.type)
  ) || [];

  const solutionSections = result?.filter(s =>
    ['CONCEITO', 'ABORDAGEM', 'CODIGO', 'INTERPRETACAO'].includes(s.type)
  ) || [];

  const hasResult = result && result.length > 0;
  const isEmpty = !hasResult && status === 'idle';

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">

          {/* Config panel */}
          <div className="bg-card rounded-lg p-5 border border-gray-800 mb-6">
            <h3 className="font-display font-semibold text-ink text-sm mb-4">Configurar problema</h3>

            {/* Difficulty */}
            <div className="mb-4">
              <label className="text-muted text-xs font-semibold uppercase tracking-wider block mb-2">
                Dificuldade
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {DIFFICULTIES.map(d => (
                  <button
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    className={`p-3 rounded-lg text-left transition-all duration-200 border ${
                      difficulty === d.id
                        ? 'border-primary bg-primary/10 text-ink'
                        : 'border-gray-700 hover:border-gray-600 text-muted hover:text-ink'
                    }`}
                  >
                    <p className="text-sm font-medium">{d.label}</p>
                    <p className="text-xs mt-0.5 opacity-70">{d.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Exam style */}
            <div className="mb-4">
              <label className="text-muted text-xs font-semibold uppercase tracking-wider block mb-2">
                Estilo de exame (opcional)
              </label>
              <div className="flex flex-wrap gap-2">
                {EXAM_STYLES.map(e => (
                  <button
                    key={e.id}
                    onClick={() => setExamStyle(e.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${
                      examStyle === e.id
                        ? 'border-primary bg-primary/10 text-ink'
                        : 'border-gray-700 hover:border-gray-600 text-muted hover:text-ink'
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic */}
            <div className="mb-4">
              <label className="text-muted text-xs font-semibold uppercase tracking-wider block mb-2">
                Subtema específico (opcional)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: destilação binária, reator PFR com reciclo..."
                className="w-full bg-bg border border-gray-700 rounded-lg px-4 py-2.5 text-ink text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-200"
              />
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={status === 'loading'}
              className="w-full px-5 py-3 bg-primary rounded-lg text-white font-medium text-sm hover:bg-primary/80 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
            >
              {status === 'loading' ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Gerando problema...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  {hasResult ? 'Gerar outro problema' : 'Gerar problema'}
                </>
              )}
            </button>
          </div>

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
            </div>
          )}

          {/* Problem sections */}
          {hasResult && (
            <div className="space-y-3 animate-fade-in-up">
              {problemSections.map((section, i) => (
                <MessageCard key={`prob-${i}`} type={section.type} content={section.content} />
              ))}

              {/* Show/hide solution button */}
              {solutionSections.length > 0 && (
                <div className="flex justify-center py-4">
                  <button
                    onClick={() => setShowSolution(!showSolution)}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg border border-primary/40 text-primary hover:bg-primary/10 transition-all duration-200 text-sm font-medium"
                  >
                    {showSolution ? <EyeOff size={16} /> : <Eye size={16} />}
                    {showSolution ? 'Esconder solução' : 'Mostrar solução'}
                  </button>
                </div>
              )}

              {/* Solution sections */}
              {showSolution && solutionSections.map((section, i) => (
                <MessageCard key={`sol-${i}`} type={section.type} content={section.content} />
              ))}

              <div ref={resultRef} />
            </div>
          )}

          {/* Empty state */}
          {isEmpty && !hasResult && (
            <EmptyState mode="generate" />
          )}
        </div>
      </div>
    </div>
  );
}
