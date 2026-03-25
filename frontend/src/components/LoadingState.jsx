const SECTIONS = [
  { label: 'Analisando o problema...', color: 'border-conceito' },
  { label: '', color: 'border-abordagem' },
  { label: '', color: 'border-codigo' },
  { label: '', color: 'border-interpretacao' },
];

export default function LoadingState() {
  return (
    <div className="space-y-4 animate-fade-in-up">
      {SECTIONS.map((section, i) => (
        <div
          key={i}
          className={`bg-card rounded-lg p-5 border-l-[3px] ${section.color}`}
        >
          {section.label && (
            <p className="text-muted text-sm mb-3">{section.label}</p>
          )}
          <div className="space-y-2">
            <div className="h-3 bg-gray-700/50 rounded animate-pulse w-3/4" />
            <div className="h-3 bg-gray-700/50 rounded animate-pulse w-full" />
            <div className="h-3 bg-gray-700/50 rounded animate-pulse w-5/6" />
            {i === 2 && (
              <>
                <div className="h-3 bg-gray-700/50 rounded animate-pulse w-full mt-3" />
                <div className="h-3 bg-gray-700/50 rounded animate-pulse w-2/3" />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
