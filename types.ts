
export enum NodeStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed'
}

export enum NodeType {
  PARENT = 'parent',
  CHILD = 'child'
}

export interface MindMapNode {
  id: string;
  parentId: string | null;
  label: string;
  description: string;
  content?: string;
  type: NodeType;
  status: NodeStatus;
  prerequisites: string[]; // IDs of other nodes
  x?: number;
  y?: number;
}

export interface Viewport {
  x: number;
  y: number;
  k: number;
}
