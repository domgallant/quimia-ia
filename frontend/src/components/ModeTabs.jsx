export default function ModeTabs({ modes, active, onSelect }) {
  return (
    <div className="shrink-0 bg-sidebar border-b border-gray-800 px-6">
      <div className="flex gap-1 overflow-x-auto scrollbar-none">
        {modes.map((mode) => {
          const isActive = mode.id === active;
          return (
            <button
              key={mode.id}
              onClick={() => onSelect(mode.id)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium
                border-b-2 transition-all duration-200 ease-in-out whitespace-nowrap
                ${isActive
                  ? 'border-primary text-ink'
                  : 'border-transparent text-muted hover:text-ink hover:border-gray-600'
                }
              `}
            >
              <span>{mode.emoji}</span>
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
