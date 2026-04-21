# HR Workflow Designer (React + React Flow)

Functional prototype for visually creating and testing internal HR workflows such as onboarding, leave approval, and document verification.

## Tech Stack

- React 19 + TypeScript
- Vite
- React Flow
- Zustand
- Tailwind CSS

## Run Locally

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
```

## Implemented Requirements

### 1) Workflow Canvas

- Drag-and-drop from left sidebar into canvas
- Node types:
  - Start
  - Task
  - Approval
  - Automated Step
  - End
- Connect nodes with directed edges
- Select node to edit in the right configuration panel
- Delete nodes and edges using React Flow default interactions
- Real-time validation annotations on nodes and edges

Validation includes:

- Exactly one Start node
- Start node has no incoming edges (must be first)
- End nodes have no outgoing edges
- Orphan / dead-end checks for non-terminal nodes
- Reachability from Start
- Cycle detection

### 2) Node Configuration Forms

Forms are controlled and type-safe per node type:

- Start Node
  - Title
  - Metadata key/value pairs
- Task Node
  - Title
  - Description
  - Assignee
  - Due date
  - Custom fields key/value pairs
- Approval Node
  - Title
  - Approver role
  - Auto-approve threshold
- Automated Step Node
  - Title
  - Action selection from mock API
  - Dynamic parameters rendered from selected action definition
- End Node
  - End message
  - Summary flag toggle

### 3) Mock API Layer

Implemented in [src/services/mockApi.ts](src/services/mockApi.ts).

- `getAutomations()` simulates `GET /automations`
- `postSimulate(payload)` simulates `POST /simulate`

Mock automations include:

- `send_email`
- `generate_doc`
- `notify_slack`
- `create_jira_ticket`

### 4) Workflow Sandbox / Simulation Panel

- Serializes current graph (`nodes` + `edges`) and submits to mock `POST /simulate`
- Displays step-by-step execution log
- Displays validation failures and rule-level errors
- Header button can trigger simulation globally

## Architecture Overview

- [src/store/useWorkflowStore.ts](src/store/useWorkflowStore.ts)
  - Central workflow state (`nodes`, `edges`, selection)
  - Canvas handlers (`onNodesChange`, `onEdgesChange`, `onConnect`)
  - Snapshot-based undo/redo
  - Validation pipeline
- [src/components/canvas/WorkflowCanvas.tsx](src/components/canvas/WorkflowCanvas.tsx)
  - React Flow setup and DnD canvas interactions
- [src/components/canvas/CustomNode.tsx](src/components/canvas/CustomNode.tsx)
  - Shared renderer for all custom node visuals and error badges
- [src/components/panel/PropertyPanel.tsx](src/components/panel/PropertyPanel.tsx)
  - Node-type specific forms and controlled updates
- [src/components/panel/SimulatorPanel.tsx](src/components/panel/SimulatorPanel.tsx)
  - Simulation trigger + execution timeline
- [src/types/workflow.ts](src/types/workflow.ts)
  - Node, simulation, and API contracts

## Assumptions and Scope

- No authentication or persistence is implemented.
- The simulation executes a deterministic path by following available outgoing edges from Start.
- Validation prevents invalid structures from simulating successfully.

## Extensibility Notes

The architecture is designed for straightforward extension:

- Add new node types by extending `NodeType`, default data factory, custom form block, and renderer map.
- Replace `mockApi` with real HTTP service without changing UI contracts.
- Add export/import JSON by serializing Zustand state.
- Add minimap, auto-layout, and richer execution engines without restructuring core modules.
