import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Connection,
  Edge,
  EdgeChange,
  NodeChange,
  OnConnect,
  OnEdgesChange,
  OnNodesChange,
} from "reactflow";
import { v4 as uuidv4 } from "uuid";
import { create } from "zustand";
import { cn } from "../lib/utils";
import {
  ApprovalNodeData,
  AutomatedNodeData,
  NodeType,
  TaskNodeData,
  WorkflowNode,
  WorkflowNodeData,
} from "../types/workflow";

const MAX_HISTORY = 50;

interface HistoryState {
  nodes: WorkflowNode[];
  edges: Edge[];
}

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: Edge[];
  past: HistoryState[];
  future: HistoryState[];
  selectedNodeId: string | null;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  setSelectedNodeId: (id: string | null) => void;
  takeSnapshot: () => void;
  validateNodes: () => void;
  undo: () => void;
  redo: () => void;
}

const initialNodes: WorkflowNode[] = [
  {
    id: "start-1",
    type: "custom",
    position: { x: 250, y: 100 },
    data: {
      label: "New Employee Onboarding",
      type: "start",
      metadata: [],
    },
  },
];

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  past: [],
  future: [],
  selectedNodeId: null,

  takeSnapshot: () => {
    const { nodes, edges, past } = get();
    // Only snapshot if state changed from last one to avoid redundant frames
    const lastSnapshot = past[past.length - 1];
    if (
      lastSnapshot &&
      JSON.stringify(lastSnapshot.nodes) === JSON.stringify(nodes) &&
      JSON.stringify(lastSnapshot.edges) === JSON.stringify(edges)
    ) {
      return;
    }

    set({
      past: [
        ...past.slice(past.length >= MAX_HISTORY ? 1 : 0),
        { nodes: [...nodes], edges: [...edges] },
      ],
      future: [],
    });
  },

  validateNodes: () => {
    const { nodes, edges } = get();
    const nodeErrorMap = new Map<string, string[]>();
    const startNodes = nodes.filter((node) => node.data.type === "start");

    if (startNodes.length === 0) {
      for (const node of nodes) {
        nodeErrorMap.set(node.id, [
          "Workflow must contain exactly one Start node",
        ]);
      }
    }

    if (startNodes.length > 1) {
      for (const startNode of startNodes) {
        nodeErrorMap.set(startNode.id, [
          ...(nodeErrorMap.get(startNode.id) || []),
          "Only one Start node is allowed",
        ]);
      }
    }

    const primaryStartNodeId = startNodes[0]?.id;
    const reachableNodeIds = primaryStartNodeId
      ? getReachableNodeIds(primaryStartNodeId, edges)
      : new Set<string>();
    const cycleNodeIds = getCycleNodeIds(
      nodes.map((node) => node.id),
      edges,
    );

    const validatedNodes = nodes.map((node) => {
      const errors = [...(nodeErrorMap.get(node.id) || [])];
      const data = node.data;

      if (!data.label?.trim()) {
        errors.push("Label is required");
      }

      const incomingEdges = edges.filter((edge) => edge.target === node.id);
      const outgoingEdges = edges.filter((edge) => edge.source === node.id);

      if (data.type === "start") {
        if (incomingEdges.length > 0) {
          errors.push("Start node must be first (no incoming connections)");
        }
        if (outgoingEdges.length === 0) {
          errors.push("Start node must lead somewhere");
        }
      } else if (data.type === "end") {
        if (incomingEdges.length === 0) {
          errors.push("End node is unreachable");
        }
        if (outgoingEdges.length > 0) {
          errors.push("End node cannot have outgoing connections");
        }
      } else {
        if (incomingEdges.length === 0) {
          errors.push("Step is orphaned (no incoming connection)");
        }
        if (outgoingEdges.length === 0) {
          errors.push("Step is a dead-end (no outgoing connection)");
        }
      }

      if (primaryStartNodeId && !reachableNodeIds.has(node.id)) {
        errors.push("Step is unreachable from Start node");
      }

      if (cycleNodeIds.has(node.id)) {
        errors.push("Cycle detected in workflow path");
      }

      if (data.type === "task") {
        const taskData = data as TaskNodeData;
        if (!taskData.assignee?.trim()) {
          errors.push("Assignee is required");
        }
      } else if (data.type === "approval") {
        const approvalData = data as ApprovalNodeData;
        if (!approvalData.approverRole?.trim()) {
          errors.push("Approver role is required");
        }
      } else if (data.type === "automated") {
        const automatedData = data as AutomatedNodeData;
        if (!automatedData.actionId) {
          errors.push("System action must be selected");
        }
      }

      return {
        ...node,
        data: { ...data, errors: errors.length > 0 ? errors : undefined },
      };
    });

    const validatedEdges = edges.map((edge) => {
      const sourceNode = nodes.find((n) => n.id === edge.source);
      const targetNode = nodes.find((n) => n.id === edge.target);
      const hasSourceError =
        sourceNode?.data.errors && sourceNode.data.errors.length > 0;
      const hasTargetError =
        targetNode?.data.errors && targetNode.data.errors.length > 0;

      return {
        ...edge,
        className: cn(
          edge.className,
          hasSourceError || hasTargetError ? "error opacity-50" : "",
        ),
      };
    });

    set({ nodes: validatedNodes, edges: validatedEdges });
  },

  undo: () => {
    const { past, future, nodes, edges } = get();
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);

    set({
      nodes: previous.nodes,
      edges: previous.edges,
      past: newPast,
      future: [{ nodes, edges }, ...future].slice(0, MAX_HISTORY),
    });
    get().validateNodes();
  },

  redo: () => {
    const { past, future, nodes, edges } = get();
    if (future.length === 0) return;

    const next = future[0];
    const newFuture = future.slice(1);

    set({
      nodes: next.nodes,
      edges: next.edges,
      past: [...past, { nodes, edges }].slice(
        past.length >= MAX_HISTORY ? 1 : 0,
      ),
      future: newFuture,
    });
    get().validateNodes();
  },

  onNodesChange: (changes: NodeChange[]) => {
    const hasDeletion = changes.some((c) => c.type === "remove");

    // If deleting, snapshot the state before it's gone
    if (hasDeletion) {
      get().takeSnapshot();
    }

    set({
      nodes: applyNodeChanges(changes, get().nodes) as WorkflowNode[],
    });
    get().validateNodes();
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
    get().validateNodes();
  },

  onConnect: (connection: Connection) => {
    get().takeSnapshot();
    set({
      edges: addEdge(connection, get().edges),
    });
    get().validateNodes();
  },

  setNodes: (nodes: WorkflowNode[]) => set({ nodes }),
  setEdges: (edges: Edge[]) => set({ edges }),

  addNode: (type: NodeType, position: { x: number; y: number }) => {
    get().takeSnapshot();
    const id = `${type}-${uuidv4()}`;
    const newNode: WorkflowNode = {
      id,
      type: "custom",
      position,
      data: getDefaultDataForType(type),
    };
    set({ nodes: [...get().nodes, newNode] });
    get().validateNodes();
  },

  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => {
    get().takeSnapshot();
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, ...data } };
        }
        return node;
      }),
    });
    get().validateNodes();
  },

  setSelectedNodeId: (id: string | null) => set({ selectedNodeId: id }),
}));

function getDefaultDataForType(type: NodeType): WorkflowNodeData {
  switch (type) {
    case "start":
      return { type, label: "Start Workflow", metadata: [] };
    case "task":
      return {
        type,
        label: "Human Task",
        assignee: "",
        dueDate: "",
        customFields: [],
      };
    case "approval":
      return {
        type,
        label: "Manager Approval",
        approverRole: "Manager",
        threshold: 1,
      };
    case "automated":
      return { type, label: "Automation Step", actionId: "", params: {} };
    case "end":
      return {
        type,
        label: "End Workflow",
        endMessage: "Process Complete",
        showSummary: true,
      };
    default:
      return { type: "task", label: "New Node" } as any;
  }
}

function getReachableNodeIds(startNodeId: string, edges: Edge[]): Set<string> {
  const visited = new Set<string>();
  const queue: string[] = [startNodeId];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || visited.has(current)) {
      continue;
    }

    visited.add(current);
    const neighbors = edges
      .filter((edge) => edge.source === current)
      .map((edge) => edge.target);
    queue.push(...neighbors);
  }

  return visited;
}

function getCycleNodeIds(nodeIds: string[], edges: Edge[]): Set<string> {
  const adjacency = new Map<string, string[]>();
  for (const nodeId of nodeIds) {
    adjacency.set(nodeId, []);
  }

  for (const edge of edges) {
    const neighbors = adjacency.get(edge.source);
    if (neighbors) {
      neighbors.push(edge.target);
    }
  }

  const visited = new Set<string>();
  const inStack = new Set<string>();
  const cycleNodes = new Set<string>();

  const dfs = (nodeId: string) => {
    visited.add(nodeId);
    inStack.add(nodeId);

    for (const neighbor of adjacency.get(nodeId) || []) {
      if (!visited.has(neighbor)) {
        dfs(neighbor);
        continue;
      }
      if (inStack.has(neighbor)) {
        cycleNodes.add(nodeId);
        cycleNodes.add(neighbor);
      }
    }

    inStack.delete(nodeId);
  };

  for (const nodeId of nodeIds) {
    if (!visited.has(nodeId)) {
      dfs(nodeId);
    }
  }

  return cycleNodes;
}
