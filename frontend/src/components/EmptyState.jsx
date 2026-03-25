import { FlaskConical, Sparkles, Code2 } from 'lucide-react';

const SOLVE_EXAMPLES = [
  'Calcule a conversão de um reator CSTR para uma reação de primeira ordem com k=0.1 min⁻¹ e tempo de residência τ=10 min.',
  'Determine a perda de carga em uma tubulação de aço de 50m, diâmetro 2 polegadas, vazão de 5 m³/h de água a 25°C usando Darcy-Weisbach.',
  'Resolva o balanço de massa para destilação binária etanol-água: alimentação 100 mol/h a 40% mol de etanol, refluxo total.',
];

const MODE_CONFIG = {
  solve: {
    icon: FlaskConical,
    title: 'Bem-vindo ao modo Resolver',
    subtitle: 'Cole o enunciado de um problema de engenharia química e eu resolvo passo a passo com código Python executável.',
    showExamples: true,
  },
  generate: {
    icon: Sparkles,
    title: 'Gerador de problemas',
    subtitle: 'Configure a dificuldade, o estilo de exame e o subtema acima, depois clique "Gerar problema". Você pode tentar resolver antes de ver a solução.',
    showExamples: false,
  },
  verify: {
    icon: Code2,
    title: 'Verificador de código',
    subtitle: 'Cole seu código Python acima e eu analiso os erros, corrijo e sugiro melhorias. Você pode também executar o código original e o corrigido para comparar.',
    showExamples: false,
  },
};

export default function EmptyState({ mode = 'solve', onSelectExample }) {
  const config = MODE_CONFIG[mode] || MODE_CONFIG.solve;
  const Icon = config.icon;

  return (
    <div className="flex items-center justify-center p-6 min-h-[300px]">
      <div className="text-center max-w-lg">
        <Icon className="mx-auto text-primary mb-4 opacity-60" size={56} />
        <h2 className="font-display font-semibold text-xl text-ink mb-2">
          {config.title}
        </h2>
        <p className="text-muted text-sm mb-8 leading-relaxed">
          {config.subtitle}
        </p>

        {config.showExamples && onSelectExample && (
          <div className="space-y-3">
            <p className="text-muted text-xs font-semibold uppercase tracking-wider">
              Experimente um exemplo
            </p>
            {SOLVE_EXAMPLES.map((ex, i) => (
              <button
                key={i}
                onClick={() => onSelectExample(ex)}
                className="w-full text-left p-4 rounded-lg bg-card/60 border border-gray-800 hover:bg-card hover:border-primary/30 transition-all duration-200 active:scale-[0.98]"
              >
                <p className="text-ink text-sm leading-relaxed line-clamp-2">{ex}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
