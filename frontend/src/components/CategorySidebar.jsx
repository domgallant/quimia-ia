export default function CategorySidebar({ categories, selected, onSelect, solvedCounts }) {
  return (
    <nav className="p-4 space-y-1 pt-6">
      <p className="text-muted text-xs font-semibold uppercase tracking-wider mb-3 px-3">
        Categorias
      </p>
      {categories.map((cat) => {
        const isActive = cat.id === selected;
        const count = solvedCounts[cat.id] || 0;

        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`
              w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
              transition-all duration-200 ease-in-out text-left
              ${isActive
                ? 'bg-card border-l-[3px] border-primary text-ink'
                : 'text-muted hover:bg-card/50 hover:text-ink border-l-[3px] border-transparent'
              }
            `}
          >
            <span className="text-base shrink-0">{cat.icon}</span>
            <span className="flex-1 truncate">{cat.name}</span>
            {count > 0 && (
              <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                {count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
