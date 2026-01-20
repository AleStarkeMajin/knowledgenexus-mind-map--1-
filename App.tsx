
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { MindMapNode, NodeStatus, NodeType } from './types';
import { INITIAL_NODES } from './constants';
import MapCanvas from './components/MapCanvas';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import NodeEditor from './components/NodeEditor';
import FullContentOverlay from './components/FullContentOverlay';
import ConfirmationModal from './components/ConfirmationModal';
import FileExplorer from './components/FileExplorer';

const App: React.FC = () => {
  const [nodes, setNodes] = useState<MindMapNode[]>(INITIAL_NODES);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isFullContentOpen, setIsFullContentOpen] = useState(false);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  // SYNC: When currentNodeId or selectedNodeId changes, open corresponding folders in explorer
  useEffect(() => {
    const targetId = currentNodeId || selectedNodeId;
    if (!targetId) return;

    const newExpanded = new Set(expandedFolders);
    let current = nodes.find(n => n.id === targetId);
    
    // If we just entered a node (it's a parent), open it
    if (current && current.type === NodeType.PARENT) {
      newExpanded.add(current.id);
    }
    
    // Always open all ancestors
    while (current && current.parentId) {
      newExpanded.add(current.parentId);
      current = nodes.find(n => n.id === current?.parentId);
    }
    setExpandedFolders(newExpanded);
  }, [currentNodeId, selectedNodeId]);

  const toggleFolder = useCallback((id: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type: 'danger' | 'info';
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {}, type: 'info' });

  const triggerConfirm = (title: string, message: string, onConfirm: () => void, type: 'danger' | 'info' = 'info') => {
    setConfirmState({ isOpen: true, title, message, onConfirm, type });
  };

  const handleUpdateNode = useCallback((updatedNode: MindMapNode) => {
    setNodes(prev => prev.map(n => n.id === updatedNode.id ? updatedNode : n));
  }, []);

  const handleNodeClick = useCallback((node: MindMapNode) => {
    if (node.type === NodeType.PARENT) {
      setCurrentNodeId(node.id);
      setFocusedNodeId(null);
      setSelectedNodeId(null);
    } else {
      setSelectedNodeId(node.id);
      setFocusedNodeId(node.id);
    }
  }, []);

  const handleSearchSelect = useCallback((node: MindMapNode) => {
    if (node.parentId !== currentNodeId) {
      setCurrentNodeId(node.parentId);
    }
    setSelectedNodeId(node.id);
    setFocusedNodeId(node.id);
  }, [currentNodeId]);

  const handleNextLesson = useCallback((currentId: string) => {
    const updatedNodes = nodes.map(n => n.id === currentId ? { ...n, status: NodeStatus.COMPLETED } : n);
    setNodes(updatedNodes);

    // Try finding next in current level
    let nextNode = updatedNodes.find(n => n.parentId === currentNodeId && n.prerequisites.includes(currentId) && n.status !== NodeStatus.COMPLETED);
    
    // If not found, check if parent is completed and find next connected to parent
    if (!nextNode && currentNodeId) {
        const parentNode = nodes.find(n => n.id === currentNodeId);
        if (parentNode) {
            nextNode = updatedNodes.find(n => n.prerequisites.includes(parentNode.id) && n.status !== NodeStatus.COMPLETED);
        }
    }
    
    setIsFullContentOpen(false);

    if (nextNode) {
      setTimeout(() => { handleSearchSelect(nextNode!); }, 300);
    } else {
      setSelectedNodeId(null);
      alert('¡Has completado esta sección!');
    }
  }, [nodes, currentNodeId, handleSearchSelect]);

  const handleBreadcrumbClick = useCallback((id: string | null) => {
    const previousId = currentNodeId;
    setCurrentNodeId(id);
    setSelectedNodeId(null);
    
    // SYNC: Close the folder we just exited
    if (previousId && id !== previousId) {
        setExpandedFolders(prev => {
            const next = new Set(prev);
            next.delete(previousId);
            return next;
        });
    }

    if (previousId) setFocusedNodeId(previousId);
    else setFocusedNodeId(null);
  }, [currentNodeId]);

  const breadcrumbs = useMemo(() => {
    const chain: MindMapNode[] = [];
    let currentId = currentNodeId;
    while (currentId) {
      const node = nodes.find(n => n.id === currentId);
      if (node) {
        chain.unshift(node);
        currentId = node.parentId;
      } else { break; }
    }
    return chain;
  }, [currentNodeId, nodes]);

  const filteredNodes = useMemo(() => nodes.filter(n => n.parentId === currentNodeId), [nodes, currentNodeId]);
  const selectedNode = useMemo(() => nodes.find(n => n.id === selectedNodeId) || null, [nodes, selectedNodeId]);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 overflow-hidden select-none relative">
      <Header 
        nodes={nodes}
        breadcrumbs={breadcrumbs}
        onBreadcrumbClick={handleBreadcrumbClick}
        onSearchSelect={handleSearchSelect}
        onOpenExplorer={() => setIsExplorerOpen(true)}
      />
      
      <FileExplorer 
        nodes={nodes}
        isOpen={isExplorerOpen}
        onClose={() => setIsExplorerOpen(false)}
        expandedFolders={expandedFolders}
        onToggleFolder={toggleFolder}
        onSelectNode={handleSearchSelect}
        currentNodeId={currentNodeId}
        selectedNodeId={selectedNodeId}
      />

      <div className="flex flex-1 relative overflow-hidden">
        <div className="flex-1 relative bg-white">
          <MapCanvas 
            nodes={filteredNodes}
            allNodes={nodes}
            onNodeClick={handleNodeClick}
            selectedNodeId={selectedNodeId}
            focusedNodeId={focusedNodeId}
            onNavigateToPrerequisite={(id) => {
                const targetNode = nodes.find(n => n.id === id);
                if (targetNode) handleSearchSelect(targetNode);
            }}
          />
          
          <div className="absolute bottom-6 right-6 flex flex-col gap-2">
            <button 
              onClick={() => { setIsEditing(true); setSelectedNodeId(null); }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-110"
              title="Agregar Nodo"
            >
              <i className="fas fa-plus text-xl"></i>
            </button>
            <button 
               onClick={() => { setCurrentNodeId(null); setFocusedNodeId(null); setSelectedNodeId(null); }}
               className="bg-white hover:bg-slate-100 text-slate-700 w-12 h-12 rounded-full shadow-md flex items-center justify-center transition-transform hover:scale-105 border border-slate-200"
               title="Ir al Inicio"
            >
              <i className="fas fa-home text-xl"></i>
            </button>
          </div>
        </div>

        {selectedNode && selectedNode.type === NodeType.CHILD && (
          <Sidebar 
            selectedNode={selectedNode}
            allNodes={nodes}
            onEdit={() => { triggerConfirm('¿Editar?', `Modificarás "${selectedNode.label}".`, () => { setConfirmState(p => ({...p, isOpen: false})); setIsEditing(true); }); }}
            onDelete={() => triggerConfirm('Eliminar', `¿Estás seguro de eliminar "${selectedNode.label}"?`, () => {
                setNodes(prev => prev.filter(n => n.id !== selectedNode.id));
                setSelectedNodeId(null);
                setConfirmState(p => ({...p, isOpen: false}));
            }, 'danger')}
            onStatusChange={(status) => handleUpdateNode({ ...selectedNode, status })}
            onShowFullContent={() => {
              if (selectedNode.status === NodeStatus.TODO) handleUpdateNode({ ...selectedNode, status: NodeStatus.IN_PROGRESS });
              setIsFullContentOpen(true);
            }}
            onNavigateToNode={handleSearchSelect}
            onClose={() => setSelectedNodeId(null)}
          />
        )}
      </div>

      {isEditing && (
        <NodeEditor 
          nodes={nodes}
          editingNode={selectedNode}
          currentParentId={currentNodeId}
          onSave={(data) => {
            if (selectedNode) {
              handleUpdateNode({ ...selectedNode, ...data });
              setIsEditing(false);
            } else {
              setNodes(prev => [...prev, { ...data, id: `node-${Date.now()}` } as MindMapNode]);
              setIsEditing(false);
            }
          }}
          onClose={() => setIsEditing(false)}
        />
      )}

      {isFullContentOpen && selectedNode && (
        <FullContentOverlay 
          node={selectedNode}
          onClose={() => setIsFullContentOpen(false)}
          onNextLesson={() => handleNextLesson(selectedNode.id)}
        />
      )}

      <ConfirmationModal 
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        type={confirmState.type}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default App;
