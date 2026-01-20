
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { MindMapNode, NodeType, NodeStatus } from '../types';
import { STATUS_COLORS } from '../constants';

interface MapCanvasProps {
  nodes: MindMapNode[];
  allNodes: MindMapNode[];
  selectedNodeId: string | null;
  focusedNodeId: string | null;
  onNodeClick: (node: MindMapNode) => void;
  onNavigateToPrerequisite: (id: string) => void;
}

const MapCanvas: React.FC<MapCanvasProps> = ({ 
  nodes, 
  allNodes, 
  selectedNodeId, 
  focusedNodeId,
  onNodeClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gRef = useRef<SVGGElement>(null);

  const getParentStatus = (parentId: string): NodeStatus => {
    const children = allNodes.filter(n => n.parentId === parentId);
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

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Rank calculation
    const getRank = (node: MindMapNode, visited = new Set<string>()): number => {
      if (visited.has(node.id)) return 0;
      visited.add(node.id);
      const internalPres = node.prerequisites.filter(id => nodes.some(n => n.id === id));
      if (internalPres.length === 0) return 0;
      return 1 + Math.max(...internalPres.map(id => {
        const preNode = nodes.find(n => n.id === id)!;
        return getRank(preNode, visited);
      }));
    };

    const nodesWithRank = nodes.map(n => ({ ...n, rank: getRank(n) }));
    const nodesByRank: Record<number, MindMapNode[]> = {};
    nodesWithRank.forEach(n => {
      if (!nodesByRank[n.rank]) nodesByRank[n.rank] = [];
      nodesByRank[n.rank].push(n);
    });

    // Shorter Spacing
    const Y_SPACING = 160;
    const X_SPACING = 280;
    const NODE_WIDTH = 220;
    const MAX_NODE_WIDTH = 240;
    
    const layoutNodes = nodesWithRank.map(n => {
      const rankNodes = nodesByRank[n.rank];
      const index = rankNodes.findIndex(rn => rn.id === n.id);
      const totalInRank = rankNodes.length;
      return {
        ...n,
        x: (index - (totalInRank - 1) / 2) * X_SPACING + width / 2,
        y: n.rank * Y_SPACING + 100,
        currentStatus: n.type === NodeType.PARENT ? getParentStatus(n.id) : n.status
      };
    });

    const links: any[] = [];
    nodes.forEach(node => {
      node.prerequisites.forEach(preId => {
        const target = layoutNodes.find(n => n.id === node.id);
        const source = layoutNodes.find(n => n.id === preId);
        if (source && target) links.push({ source, target });
      });
    });

    // Arrow marker
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 5)
      .attr('markerHeight', 5)
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
      .attr('fill', '#94a3b8');

    const lineGenerator = d3.linkVertical()
      .x((d: any) => d.x)
      .y((d: any) => d.y);

    g.append('g')
      .selectAll('path')
      .data(links)
      .enter()
      .append('path')
      .attr('d', (d: any) => lineGenerator({ source: d.source, target: d.target }))
      .attr('fill', 'none')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    const nodeElements = g.append('g')
      .selectAll('g')
      .data(layoutNodes)
      .enter()
      .append('g')
      .attr('class', 'cursor-pointer')
      .attr('transform', (d: any) => `translate(${d.x - NODE_WIDTH / 2},${d.y - 35})`)
      .on('click', (event, d) => onNodeClick(d));

    // Dynamic Height Wrapper
    nodeElements.append('foreignObject')
      .attr('width', NODE_WIDTH)
      .attr('height', 150)
      .append('xhtml:div')
      .attr('class', (d: any) => `flex items-center gap-3 p-4 rounded-2xl border-2 transition-all shadow-md overflow-hidden ${
        d.id === selectedNodeId ? 'ring-4 ring-indigo-200 border-indigo-500 scale-105' : 'border-white'
      }`)
      .style('background-color', (d: any) => 
        d.currentStatus === NodeStatus.COMPLETED ? '#ecfdf5' : 
        d.currentStatus === NodeStatus.IN_PROGRESS ? '#fffbeb' : '#ffffff'
      )
      .style('border-color', (d: any) => STATUS_COLORS[d.currentStatus as NodeStatus])
      .html((d: any) => `
        <div class="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white" style="background-color: ${STATUS_COLORS[d.currentStatus as NodeStatus]}">
            <i class="fas ${d.type === NodeType.PARENT ? 'fa-folder' : 'fa-file-alt'} text-xs"></i>
        </div>
        <div class="flex flex-col min-w-0 flex-1">
            <span class="font-bold text-xs text-slate-800 line-clamp-2 leading-tight">${d.label}</span>
            <span class="text-[9px] uppercase tracking-widest text-slate-400 font-bold mt-1">${d.type === NodeType.PARENT ? 'Módulo' : 'Tema'}</span>
        </div>
      `);

    const focusOnId = focusedNodeId || (layoutNodes.length > 0 ? layoutNodes[0].id : null);
    if (focusOnId) {
      const target = layoutNodes.find(n => n.id === focusOnId);
      if (target) {
        svg.transition().duration(800).call(
          zoom.transform,
          d3.zoomIdentity.translate(width / 2 - target.x * 0.8, height / 2 - target.y * 0.8).scale(0.8)
        );
      }
    }

  }, [nodes, selectedNodeId, focusedNodeId, allNodes]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-slate-50/30 touch-none">
      <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      
      <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-md p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-2 z-10 pointer-events-none md:pointer-events-auto">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Estados</div>
        <div className="flex items-center gap-2 text-[10px] md:text-xs text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Aprendido / Completo</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] md:text-xs text-slate-600">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>En Proceso</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] md:text-xs text-slate-600">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            <span>Pendiente</span>
        </div>
      </div>
    </div>
  );
};

export default MapCanvas;
