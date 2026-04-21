import { Edge } from "reactflow";
import {
  AutomationAction,
  SimulationRequest,
  SimulationResult,
  WorkflowNode,
} from "../types/workflow";

const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: "send_email", label: "Send Email", params: ["to", "subject"] },
  {
    id: "generate_doc",
    label: "Generate Document",
    params: ["template", "recipient"],
  },
  { id: "notify_slack", label: "Notify Slack", params: ["channel", "message"] },
  {
    id: "create_jira_ticket",
    label: "Create Jira Ticket",
    params: ["project", "summary"],
  },
];

export const mockApi = {
  getAutomations: async (): Promise<AutomationAction[]> => {
    // Simulate GET /automations
    await new Promise((resolve) => setTimeout(resolve, 500));
    return MOCK_AUTOMATIONS;
  },

  postSimulate: async (
    payload: SimulationRequest,
  ): Promise<SimulationResult> => {
    // Simulate POST /simulate
    return mockApi.simulateWorkflow(payload.nodes, payload.edges);
  },

  simulateWorkflow: async (
    nodes: WorkflowNode[],
    edges: Edge[],
  ): Promise<SimulationResult> => {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const validationErrors = validateWorkflowGraph(nodes, edges);
    if (validationErrors.length > 0) {
      return {
        success: false,
        steps: [],
        error: "Workflow validation failed.",
        validationErrors,
      };
    }

    const steps: SimulationResult["steps"] = [];
    const startNode = nodes.find((n) => n.data.type === "start");
    if (!startNode) {
      return {
        success: false,
        steps: [],
        error: "Workflow missing a Start Node.",
      };
    }

    // Deterministic traversal for sandbox simulation.
    let currentNodeId = startNode.id;
    const visited = new Set<string>();

    while (currentNodeId) {
      const node = nodes.find((n) => n.id === currentNodeId);
      if (!node || visited.has(currentNodeId)) break;

      visited.add(currentNodeId);
      steps.push({
        nodeId: node.id,
        nodeLabel: node.data.label,
        status: "completed",
        timestamp: new Date().toISOString(),
        message: `Successfully processed ${node.data.type} node`,
      });

      if (node.data.type === "end") break;

      const nextEdge = edges.find((e) => e.source === currentNodeId);
      currentNodeId = nextEdge ? nextEdge.target : "";
    }

    const hasEnd = steps.some((s) => {
      const n = nodes.find((node) => node.id === s.nodeId);
      return n?.data.type === "end";
    });

    return {
      success: hasEnd,
      steps,
      error: hasEnd ? undefined : "Workflow does not reach an End Node.",
    };
  },
};

function validateWorkflowGraph(nodes: WorkflowNode[], edges: Edge[]): string[] {
  const errors: string[] = [];
  const startNodes = nodes.filter((node) => node.data.type === "start");
  const endNodes = nodes.filter((node) => node.data.type === "end");

  if (startNodes.length !== 1) {
    errors.push("Workflow must contain exactly one Start node.");
  }

  if (endNodes.length === 0) {
    errors.push("Workflow must contain at least one End node.");
  }

  if (startNodes.length === 1) {
    const startNodeId = startNodes[0].id;
    const reachable = getReachableNodeIds(startNodeId, edges);

    if (
      startNodes.some((node) => edges.some((edge) => edge.target === node.id))
    ) {
      errors.push("Start node must not have incoming connections.");
    }

    for (const node of nodes) {
      if (!reachable.has(node.id)) {
        errors.push(
          `Node ${node.data.label || node.id} is unreachable from Start.`,
        );
      }
    }
  }

  for (const endNode of endNodes) {
    if (edges.some((edge) => edge.source === endNode.id)) {
      errors.push(
        `End node ${endNode.data.label || endNode.id} cannot have outgoing connections.`,
      );
    }
  }

  if (containsCycle(nodes, edges)) {
    errors.push(
      "Workflow contains cycles. Simulation supports acyclic flows only.",
    );
  }

  return Array.from(new Set(errors));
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
    for (const edge of edges) {
      if (edge.source === current) {
        queue.push(edge.target);
      }
    }
  }

  return visited;
}

function containsCycle(nodes: WorkflowNode[], edges: Edge[]): boolean {
  const adjacency = new Map<string, string[]>();
  for (const node of nodes) {
    adjacency.set(node.id, []);
  }

  for (const edge of edges) {
    const next = adjacency.get(edge.source);
    if (next) {
      next.push(edge.target);
    }
  }

  const visited = new Set<string>();
  const stack = new Set<string>();

  const dfs = (nodeId: string): boolean => {
    visited.add(nodeId);
    stack.add(nodeId);

    for (const neighbor of adjacency.get(nodeId) || []) {
      if (!visited.has(neighbor) && dfs(neighbor)) {
        return true;
      }
      if (stack.has(neighbor)) {
        return true;
      }
    }

    stack.delete(nodeId);
    return false;
  };

  for (const node of nodes) {
    if (!visited.has(node.id) && dfs(node.id)) {
      return true;
    }
  }

  return false;
}
