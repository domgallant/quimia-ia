import { BookOpen, Compass, Code2, CheckCircle2, FileText, Database, Lightbulb, Search, AlertTriangle, Wrench, TrendingUp } from 'lucide-react';
import CodeBlock from './CodeBlock';
import PythonRunner from './PythonRunner';

const SECTION_CONFIG = {
  // Mode Solve
  CONCEITO: { icon: BookOpen, title: 'Conceito', borderColor: 'border-conceito', iconColor: 'text-conceito' },
  ABORDAGEM: { icon: Compass, title: 'Abordagem', borderColor: 'border-abordagem', iconColor: 'text-abordagem' },
  CODIGO: { icon: Code2, title: 'Código Python', borderColor: 'border-codigo', iconColor: 'text-codigo', isCode: true },
  INTERPRETACAO: { icon: CheckCircle2, title: 'Interpretação', borderColor: 'border-interpretacao', iconColor: 'text-interpretacao' },

  // Mode Generate
  ENUNCIADO: { icon: FileText, title: 'Enunciado', borderColor: 'border-[#94a3b8]', iconColor: 'text-[#94a3b8]' },
  DADOS: { icon: Database, title: 'Dados', borderColor: 'border-[#22d3ee]', iconColor: 'text-[#22d3ee]' },
  DICA: { icon: Lightbulb, title: 'Dica', borderColor: 'border-[#fb923c]', iconColor: 'text-[#fb923c]' },

  // Mode Verify
  ANALISE: { icon: Search, title: 'Análise', borderColor: 'border-conceito', iconColor: 'text-conceito' },
  ERROS: { icon: AlertTriangle, title: 'Erros encontrados', borderColor: 'border-error', iconColor: 'text-error' },
  CORRECAO: { icon: Wrench, title: 'Código corrigido', borderColor: 'border-codigo', iconColor: 'text-codigo', isCode: true },
  MELHORIAS: { icon: TrendingUp, title: 'Melhorias sugeridas', borderColor: 'border-abordagem', iconColor: 'text-abordagem' },
};

export default function MessageCard({ type, content }) {
  const config = SECTION_CONFIG[type];

  if (!config) {
    // Message texte simple
    return (
      <div className="bg-card rounded-lg p-5 border-l-[3px] border-primary animate-fade-in-up">
        <p className="text-ink text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
      </div>
    );
  }

  const Icon = config.icon;

  // Extraire le code si c'est une section code
  let codeContent = content;
  if (config.isCode) {
    codeContent = content
      .replace(/^```python\n?/i, '')
      .replace(/^```\n?/, '')
      .replace(/\n?```$/, '')
      .trim();
  }

  return (
    <div className={`bg-card rounded-lg overflow-hidden border-l-[3px] ${config.borderColor} animate-fade-in-up`}>
      <div className="flex items-center gap-2 px-5 pt-4 pb-2">
        <Icon size={16} className={config.iconColor} />
        <h3 className={`text-sm font-semibold font-display ${config.iconColor}`}>
          {config.title}
        </h3>
      </div>

      <div className="px-5 pb-4">
        {config.isCode ? (
          <>
            <CodeBlock code={codeContent} />
            <PythonRunner code={codeContent} />
          </>
        ) : (
          <p className="text-ink text-sm leading-relaxed whitespace-pre-wrap">
            {content.trim()}
          </p>
        )}
      </div>
    </div>
  );
}
