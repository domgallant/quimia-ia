import { FlaskConical } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-16 bg-sidebar border-b border-gray-800 flex items-center px-6 shrink-0">
      <div className="flex items-center gap-3 ml-10 md:ml-0">
        <FlaskConical className="text-primary" size={28} />
        <div>
          <h1 className="font-display font-bold text-lg text-ink leading-tight">
            Químia IA
          </h1>
          <p className="text-muted text-xs font-body">
            Seu tutor de engenharia química
          </p>
        </div>
      </div>
    </header>
  );
}
