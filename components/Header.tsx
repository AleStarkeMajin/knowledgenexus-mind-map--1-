
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MindMapNode } from '../types';

interface HeaderProps {
  nodes: MindMapNode[];
  breadcrumbs: MindMapNode[];
  onBreadcrumbClick: (id: string | null) => void;
  onSearchSelect: (node: MindMapNode) => void;
  onOpenExplorer: () => void;
}

const Header: React.FC<HeaderProps> = ({ nodes, breadcrumbs, onBreadcrumbClick, onSearchSelect, onOpenExplorer }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [showMobileRoute, setShowMobileRoute] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return nodes.filter(n => 
      n.label.toLowerCase().includes(query) || 
      n.description.toLowerCase().includes(query)
    ).slice(0, 8);
  }, [nodes, searchQuery]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: scrollRef.current.scrollWidth,
        behavior: 'smooth'
      });
    }
  }, [breadcrumbs]);

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between z-50 shadow-sm">
      <div className="flex items-center gap-3 md:gap-6 overflow-hidden flex-1">
        <button 
          onClick={onOpenExplorer}
          className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
          title="Ver Archivero"
        >
          <i className="fas fa-bars"></i>
        </button>

        <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                <i className="fas fa-brain"></i>
            </div>
            <h1 className="text-lg font-bold text-slate-800 hidden lg:block">KnowledgeNexus</h1>
        </div>

        {/* Mobile vertical: Ruta Button */}
        <div className="md:hidden flex-1 flex justify-center">
            <button 
                onClick={() => setShowMobileRoute(true)}
                className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2"
            >
                <i className="fas fa-route"></i>
                Ruta
            </button>
        </div>

        {/* Desktop / Horizontal Mobile: Scrollable Breadcrumbs */}
        <nav 
          ref={scrollRef}
          className="hidden md:flex items-center text-sm font-medium text-slate-600 overflow-x-auto whitespace-nowrap scrollbar-hide flex-1"
        >
          <button 
            onClick={() => onBreadcrumbClick(null)}
            className="hover:text-indigo-600 px-2 py-1 rounded transition-colors shrink-0"
          >
            Inicio
          </button>
          {breadcrumbs.map((node, index) => (
            <React.Fragment key={node.id}>
              <i className="fas fa-chevron-right text-[10px] text-slate-400 mx-1 shrink-0"></i>
              <button 
                onClick={() => onBreadcrumbClick(node.id)}
                className={`hover:text-indigo-600 px-2 py-1 rounded transition-colors shrink-0 ${index === breadcrumbs.length - 1 ? 'text-indigo-600 font-bold' : ''}`}
              >
                {node.label}
              </button>
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="relative w-full max-w-[150px] md:max-w-md ml-4">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <i className="fas fa-search"></i>
          </span>
          <input 
            type="text"
            className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
          />
        </div>

        {showResults && searchResults.length > 0 && (
          <div className="absolute top-full right-0 w-full mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 z-[100]">
            {searchResults.map(node => (
              <button
                key={node.id}
                className="w-full text-left px-4 py-3 hover:bg-slate-50 flex flex-col transition-colors border-b border-slate-50 last:border-0"
                onClick={() => {
                  onSearchSelect(node);
                  setShowResults(false);
                  setSearchQuery('');
                }}
              >
                <span className="font-semibold text-slate-800 flex items-center gap-2">
                  <i className={`fas ${node.type === 'parent' ? 'fa-folder' : 'fa-file-alt'} text-xs text-slate-400`}></i>
                  {node.label}
                </span>
                <span className="text-xs text-slate-500 truncate">{node.description}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Route Modal */}
      {showMobileRoute && (
        <div className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6 md:hidden">
            <div className="bg-white rounded-3xl w-full max-w-sm p-6 animate-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800">Ruta Actual</h3>
                    <button onClick={() => setShowMobileRoute(false)} className="text-slate-400"><i className="fas fa-times"></i></button>
                </div>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                    <button onClick={() => { onBreadcrumbClick(null); setShowMobileRoute(false); }} className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 font-bold text-indigo-600 flex items-center gap-3">
                        <i className="fas fa-home"></i> Inicio
                    </button>
                    {breadcrumbs.map((node, index) => (
                        <button 
                            key={node.id} 
                            onClick={() => { onBreadcrumbClick(node.id); setShowMobileRoute(false); }}
                            className={`w-full text-left p-3 rounded-xl flex items-center gap-3 border ${index === breadcrumbs.length - 1 ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-bold' : 'border-slate-100 bg-white text-slate-600'}`}
                        >
                            <span className="text-slate-300 text-xs font-black">{index + 1}</span>
                            {node.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
      )}
    </header>
  );
};

export default Header;
