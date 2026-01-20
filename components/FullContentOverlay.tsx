
import React from 'react';
import { MindMapNode } from '../types';

interface FullContentOverlayProps {
  node: MindMapNode;
  onClose: () => void;
  onNextLesson: () => void;
}

const FullContentOverlay: React.FC<FullContentOverlayProps> = ({ node, onClose, onNextLesson }) => {
  return (
    <div className="fixed inset-0 z-[1000] bg-white animate-in zoom-in duration-300 flex flex-col">
      <header className="h-20 border-b border-slate-100 px-8 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors"
            title="Volver al mapa"
          >
            <i className="fas fa-arrow-left"></i>
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">{node.label}</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Lección Completa</p>
          </div>
        </div>
        
        {/* Removed redundant "Finalizar Lectura" button from here */}
      </header>

      <main className="flex-1 overflow-y-auto bg-slate-50/30 p-8 md:p-16">
        <article className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-slate-100 p-10 md:p-16">
          <div className="mb-12">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
              {node.label}
            </h2>
            <p className="text-xl text-slate-500 leading-relaxed italic border-l-4 border-indigo-500 pl-6 py-2">
              {node.description}
            </p>
          </div>

          <div className="prose prose-slate prose-lg max-w-none">
            <div className="text-slate-700 whitespace-pre-wrap leading-loose text-lg">
              {node.content || "No hay contenido detallado registrado para este tema. Puedes agregarlo editando el nodo."}
            </div>
          </div>
          
          <div className="mt-20 pt-12 border-t border-slate-100 text-center">
            <div className="inline-flex items-center gap-2 text-indigo-600 font-bold mb-4">
                <i className="fas fa-check-circle"></i>
                ¿Has terminado de estudiar?
            </div>
            <p className="text-slate-400 text-sm mb-8">
                Al continuar, este tema se marcará como completado automáticamente.
            </p>
            <button 
              onClick={onNextLesson}
              className="px-12 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 mx-auto"
            >
              <span>Siguiente Lección</span>
              <i className="fas fa-arrow-right"></i>
            </button>
          </div>
        </article>
      </main>
    </div>
  );
};

export default FullContentOverlay;
