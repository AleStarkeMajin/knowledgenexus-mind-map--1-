
import React from 'react';
import { MindMapNode, NodeStatus, NodeType } from '../types';

interface SidebarProps {
  selectedNode: MindMapNode | null;
  allNodes: MindMapNode[];
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: NodeStatus) => void;
  onShowFullContent: () => void;
  onNavigateToNode: (id: string) => void;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  selectedNode, 
  allNodes, 
  onEdit, 
  onDelete, 
  onStatusChange,
  onShowFullContent,
  onNavigateToNode,
  onClose
}) => {
  if (!selectedNode || selectedNode.type !== NodeType.CHILD) {
    return null;
  }

  // Helper to calculate global rank for sorting (depth in the prerequisite tree)
  const getGlobalRank = (node: MindMapNode, visited = new Set<string>()): number => {
    if (visited.has(node.id)) return 0;
    visited.add(node.id);
    if (!node.prerequisites || node.prerequisites.length === 0) return 0;
    
    return 1 + Math.max(...node.prerequisites.map(id => {
      const preNode = allNodes.find(n => n.id === id);
      return preNode ? getGlobalRank(preNode, visited) : 0;
    }));
  };

  const prerequisites = selectedNode.prerequisites
    .map(id => allNodes.find(n => n.id === id))
    .filter(Boolean) as MindMapNode[];

  // Sort prerequisites by their global rank (order in the learning path)
  const sortedPrerequisites = [...prerequisites].sort((a, b) => {
    return getGlobalRank(a) - getGlobalRank(b);
  });

  return (
    <aside className="w-96 bg-white border-l border-slate-200 flex flex-col shadow-2xl z-20 animate-in slide-in-from-right duration-300">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 transition-colors"
          title="Cerrar detalles"
        >
          <i className="fas fa-times"></i>
        </button>
        
        <div className="flex justify-between items-start mb-4 pr-8">
          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700`}>
            Concepto / Lección
          </span>
          <div className="flex gap-2">
            <button onClick={onEdit} className="text-slate-400 hover:text-indigo-600 p-1 transition-colors" title="Editar">
              <i className="fas fa-edit"></i>
            </button>
            <button onClick={onDelete} className="text-slate-400 hover:text-red-600 p-1 transition-colors" title="Eliminar">
              <i className="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 break-words leading-tight">{selectedNode.label}</h2>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-8">
        <section>
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Progreso</h3>
          <div className="flex flex-col gap-2">
            {(Object.values(NodeStatus) as NodeStatus[]).map(status => (
              <button
                key={status}
                onClick={() => onStatusChange(status)}
                className={`text-left px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-between border ${
                  selectedNode.status === status 
                    ? status === NodeStatus.COMPLETED ? 'bg-emerald-500 text-white border-emerald-500 shadow-md' : status === NodeStatus.IN_PROGRESS ? 'bg-amber-500 text-white border-amber-500 shadow-md' : 'bg-slate-700 text-white border-slate-700 shadow-md'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <span>{status === NodeStatus.COMPLETED ? 'Aprendido' : status === NodeStatus.IN_PROGRESS ? 'En Proceso' : 'Pendiente'}</span>
                {selectedNode.status === status && <i className="fas fa-check-circle"></i>}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Descripción</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            {selectedNode.description || 'Sin descripción disponible.'}
          </p>
        </section>

        {sortedPrerequisites.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Requisitos Previos</h3>
              <span className="text-[9px] text-slate-400 italic">Orden Global</span>
            </div>
            <div className="flex flex-col gap-2">
              {sortedPrerequisites.map((pre, idx) => (
                <button 
                  key={pre.id} 
                  onClick={() => onNavigateToNode(pre.id)}
                  className="group flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-sm transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-300 w-4 text-center">{idx + 1}</span>
                    <div className={`w-2 h-2 rounded-full ${pre.status === NodeStatus.COMPLETED ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                    <span className="text-xs font-bold text-slate-700">{pre.label}</span>
                  </div>
                  <i className="fas fa-arrow-right text-[10px] text-slate-300 group-hover:text-indigo-500 transition-colors"></i>
                </button>
              ))}
            </div>
          </section>
        )}

        <button 
          onClick={onShowFullContent}
          className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 group"
        >
          <i className="fas fa-book-open group-hover:scale-110 transition-transform"></i>
          Mostrar lección completa
        </button>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-medium text-center">
          <i className="fas fa-info-circle"></i>
          <span>Los requisitos están ordenados según la secuencia de aprendizaje global.</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
