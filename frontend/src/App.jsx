import { useState } from 'react';
import Header from './components/Header';
import CategorySidebar from './components/CategorySidebar';
import ModeTabs from './components/ModeTabs';
import SolveMode from './components/modes/SolveMode';
import GenerateMode from './components/modes/GenerateMode';
import VerifyMode from './components/modes/VerifyMode';
import { Menu } from 'lucide-react';

const CATEGORIES = [
  { id: 'balanco', name: 'Balanço de Massa e Energia', icon: '⚖️' },
  { id: 'termodinamica', name: 'Termodinâmica Química', icon: '🌡️' },
  { id: 'transporte', name: 'Fenômenos de Transporte', icon: '🌊' },
  { id: 'cinetica', name: 'Cinética e Reatores', icon: '⚗️' },
  { id: 'edo', name: 'Equações Diferenciais', icon: '📐' },
  { id: 'estatistica', name: 'Estatística e Dados', icon: '📊' },
  { id: 'livre', name: 'Problema Livre', icon: '🧪' },
];

const MODES = [
  { id: 'solve', label: 'Resolver', emoji: '🧪', description: 'Resolver um problema' },
  { id: 'generate', label: 'Gerar', emoji: '🎲', description: 'Gerar problemas' },
  { id: 'verify', label: 'Verificar', emoji: '🔍', description: 'Verificar código' },
];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('livre');
  const [activeMode, setActiveMode] = useState('solve');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [solvedCounts, setSolvedCounts] = useState({});

  const currentCategory = CATEGORIES.find(c => c.id === selectedCategory);

  const handleSolved = () => {
    setSolvedCounts(prev => ({
      ...prev,
      [selectedCategory]: (prev[selectedCategory] || 0) + 1
    }));
  };

  return (
    <div className="h-screen flex flex-col bg-bg">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile burger */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-sidebar text-ink hover:bg-card transition-all duration-200"
        >
          <Menu size={20} />
        </button>

        {/* Sidebar */}
        <div className={`
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 fixed md:static z-40
          w-[260px] h-full bg-sidebar border-r border-gray-800
          transition-transform duration-200 ease-in-out shrink-0
        `}>
          <CategorySidebar
            categories={CATEGORIES}
            selected={selectedCategory}
            onSelect={(id) => {
              setSelectedCategory(id);
              setSidebarOpen(false);
            }}
            solvedCounts={solvedCounts}
          />
        </div>

        {/* Overlay mobile */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/50 z-30"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Zone principale */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <ModeTabs modes={MODES} active={activeMode} onSelect={setActiveMode} />

          {activeMode === 'solve' && (
            <SolveMode category={currentCategory} onSolved={handleSolved} />
          )}
          {activeMode === 'generate' && (
            <GenerateMode category={currentCategory} onSolved={handleSolved} />
          )}
          {activeMode === 'verify' && (
            <VerifyMode category={currentCategory} />
          )}
        </div>
      </div>
    </div>
  );
}
