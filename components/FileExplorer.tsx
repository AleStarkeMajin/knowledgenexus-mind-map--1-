
import React, { useMemo } from 'react';
import { MindMapNode, NodeType, NodeStatus } from '../types';

interface FileExplorerProps {
  nodes: MindMapNode[];
  isOpen: boolean;
  onClose: () => void;
  expandedFolders: Set<string>;
  onToggleFolder: (id: string) => void;
  onSelectNode: (node: MindMapNode) => void;
  currentNodeId: string | null;
  selectedNodeId: string | null;
}

const FileExplorer: React.FC<FileExplorerProps> = ({
  nodes,
  isOpen,
  onClose,
  expandedFolders,
  onToggleFolder,
  onSelectNode,
  currentNodeId,
  selectedNodeId,
}) => {
  const getParentStatus = (parentId: string): NodeStatus => {
    const children = nodes.filter(n => n.parentId === parentId);
    if (children.length === 0) return NodeStatus.TODO;
    
    const allCompleted = children.every(n => {
        if (n.type === NodeType.PARENT) return getParentStatus(n.id) === NodeStatus.COMPLETED;
        return n.status === NodeStatus.COMPLETED;
    });
    if (allCompleted) return NodeStatus.COMPLETED;

    const anyInProgress = children.some(n => {
        if (n.type === NodeType.PARENT) return getParentStatus(n.id) === NodeStatus.IN_PROGRESS;
        return n.status === NodeStatus.IN_PROGRESS || n.status === NodeStatus.COMPLETED;
    });
    if (anyInProgress) return NodeStatus.IN_PROGRESS;

    return NodeStatus.TODO;
  };

  const renderTree = (parentId: string | null, depth = 0) => {
    const items = nodes.filter(n => n.parentId === parentId).sort((a, b) => a.label.localeCompare(b.label));

    return items.map(node => {
      const isParent = node.type === NodeType.PARENT;
      const isExpanded = expandedFolders.has(node.id);
      const isCurrent = node.id === currentNodeId || node.id === selectedNodeId;
      const status = isParent ? getParentStatus(node.id) : node.status;

      const statusColor = status === NodeStatus.COMPLETED ? 'text-emerald-500' : 
                          status === NodeStatus.IN_PROGRESS ? 'text-amber-500' : 'text-slate-400';

      return (
        <div key={node.id} className="flex flex-col">
          <div 
            onClick={() => isParent ? onToggleFolder(node.id) : onSelectNode(node)}
            className={`flex items-center gap-2 py-2 px-3 cursor-pointer transition-colors group ${isCurrent ? 'bg-indigo-50 border-r-4 border-indigo-500' : 'hover:bg-slate-50'}`}
            style={{ paddingLeft: `${depth * 1.25 + 1}rem` }}
          >
            <i className={`fas ${isParent ? (isExpanded ? 'fa-folder-open' : 'fa-folder') : 'fa-file-alt'} ${isCurrent ? 'text-indigo-500' : 'text-slate-400'} text-sm`}></i>
            <span className={`text-xs flex-1 truncate ${isCurrent ? 'font-bold text-indigo-700' : 'text-slate-600'}`}>
              {node.label}
            </span>
            <div className={`w-2 h-2 rounded-full ${status === NodeStatus.COMPLETED ? 'bg-emerald-500' : status === NodeStatus.IN_PROGRESS ? 'bg-amber-500' : 'bg-slate-200'}`}></div>
          </div>
          {isParent && isExpanded && renderTree(node.id, depth + 1)}
        </div>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <div className="absolute inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-[60] flex flex-col shadow-xl animate-in slide-in-from-left duration-300">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm uppercase tracking-wider">
          <i className="fas fa-archive text-indigo-500"></i>
          Archivero
        </h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <i className="fas fa-times"></i>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2 scrollbar-thin">
        {renderTree(null)}
      </div>
    </div>
  );
};

export default FileExplorer;
