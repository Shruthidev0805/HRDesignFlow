import { Edge, Node } from "reactflow";

export type NodeType = "start" | "task" | "approval" | "automated" | "end";

export interface BaseNodeData {
  label: string;
  type: NodeType;
  description?: string;
  errors?: string[];
}

export interface StartNodeData extends BaseNodeData {
  metadata: Array<{ key: string; value: string }>;
}

export interface TaskNodeData extends BaseNodeData {
  assignee: string;
  dueDate: string;
  customFields: Array<{ key: string; value: string }>;
}

export interface ApprovalNodeData extends BaseNodeData {
  approverRole: "Manager" | "HRBP" | "Director" | string;
  threshold: number;
}

export interface AutomatedNodeData extends BaseNodeData {
  actionId: string;
  params: Record<string, string>;
}

export interface EndNodeData extends BaseNodeData {
  endMessage: string;
  showSummary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

export type WorkflowNode = Node<WorkflowNodeData>;

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  nodeId: string;
  nodeLabel: string;
  status: "completed" | "failed" | "pending";
  timestamp: string;
  message: string;
}

export interface SimulationResult {
  steps: SimulationStep[];
  success: boolean;
  error?: string;
  validationErrors?: string[];
}

export interface SimulationRequest {
  nodes: WorkflowNode[];
  edges: Edge[];
}
