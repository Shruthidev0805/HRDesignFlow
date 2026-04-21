import { Plus, Trash2, X } from "lucide-react";
import { useAutomations } from "../../hooks/useAutomations";
import { useWorkflowStore } from "../../store/useWorkflowStore";
import {
  ApprovalNodeData,
  AutomatedNodeData,
  AutomationAction,
  EndNodeData,
  StartNodeData,
  TaskNodeData,
} from "../../types/workflow";
import { Button, Input, Label } from "../ui";

export const PropertyPanel = () => {
  const { selectedNodeId, nodes, updateNodeData, setSelectedNodeId } =
    useWorkflowStore();
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const { automations } = useAutomations();

  if (!selectedNode) return null;

  const data = selectedNode.data;

  const handleChange = (field: string, value: any) => {
    updateNodeData(selectedNode.id, { [field]: value });
  };

  return (
    <div className="w-[280px] border-l border-[#e2e8f0] bg-white h-full flex flex-col z-20 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-[#f1f5f9] flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#1e293b]">Node Configuration</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSelectedNodeId(null)}
          className="h-6 w-6"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="bg-[#f8fafc] p-3 rounded-[4px] border border-[#e2e8f0] mb-4">
          <p className="text-[11px] text-[#475569] leading-relaxed">
            Type: <strong className="capitalize">{data.type} Node</strong>
            <br />
            ID:{" "}
            <span className="font-mono text-[10px] bg-white px-1 rounded border border-[#e2e8f0]">
              {selectedNode.id}
            </span>
          </p>
        </div>

        <div>
          <Label>Step Title</Label>
          <Input
            value={data.label}
            onChange={(e) => handleChange("label", e.target.value)}
            placeholder="Step name..."
          />
        </div>

        {data.type === "start" && (
          <MetadataForm data={data as StartNodeData} onChange={handleChange} />
        )}

        {data.type === "task" && (
          <TaskForm data={data as TaskNodeData} onChange={handleChange} />
        )}

        {data.type === "approval" && (
          <ApprovalForm
            data={data as ApprovalNodeData}
            onChange={handleChange}
          />
        )}

        {data.type === "automated" && (
          <AutomatedForm
            data={data as AutomatedNodeData}
            onChange={handleChange}
            automations={automations}
          />
        )}

        {data.type === "end" && (
          <EndForm data={data as EndNodeData} onChange={handleChange} />
        )}

        {data.type !== "task" && (
          <div>
            <Label>Description</Label>
            <textarea
              className="flex min-h-[80px] w-full rounded-[4px] border border-[#e2e8f0] bg-white px-2 py-1.5 text-[12px] placeholder:text-[#94a3b8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3b82f6] transition-all font-medium"
              value={data.description || ""}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Task context..."
            />
          </div>
        )}
      </div>

      <div className="p-4 border-t border-[#f1f5f9]">
        <Button className="w-full" onClick={() => setSelectedNodeId(null)}>
          Save Changes
        </Button>
      </div>
    </div>
  );
};

const MetadataForm = ({
  data,
  onChange,
}: {
  data: StartNodeData;
  onChange: (f: string, v: any) => void;
}) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <Label className="mb-0">Workflow Metadata</Label>
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          onChange("metadata", [
            ...(data.metadata || []),
            { key: "", value: "" },
          ])
        }
      >
        <Plus className="w-3 h-3 mr-1" /> Add
      </Button>
    </div>
    <div className="space-y-2">
      {data.metadata?.map((m, i) => (
        <div key={i} className="flex gap-2">
          <Input
            placeholder="Key"
            value={m.key}
            onChange={(e) => {
              const next = [...data.metadata];
              next[i].key = e.target.value;
              onChange("metadata", next);
            }}
          />
          <Input
            placeholder="Value"
            value={m.value}
            onChange={(e) => {
              const next = [...data.metadata];
              next[i].value = e.target.value;
              onChange("metadata", next);
            }}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              onChange(
                "metadata",
                data.metadata.filter((_, idx) => idx !== i),
              )
            }
          >
            <Trash2 className="w-4 h-4 text-zinc-400" />
          </Button>
        </div>
      ))}
    </div>
  </div>
);

const TaskForm = ({
  data,
  onChange,
}: {
  data: TaskNodeData;
  onChange: (f: string, v: any) => void;
}) => (
  <div className="space-y-4">
    <div>
      <Label>Description</Label>
      <textarea
        className="flex min-h-[80px] w-full rounded-[4px] border border-[#e2e8f0] bg-white px-2 py-1.5 text-[12px] placeholder:text-[#94a3b8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3b82f6] transition-all font-medium"
        value={data.description || ""}
        onChange={(e) => onChange("description", e.target.value)}
        placeholder="Describe what must be completed..."
      />
    </div>
    <div>
      <Label>Assignee</Label>
      <Input
        value={data.assignee}
        onChange={(e) => onChange("assignee", e.target.value)}
        placeholder="User or Group ID"
      />
    </div>
    <div>
      <Label>Due Date</Label>
      <Input
        type="date"
        value={data.dueDate}
        onChange={(e) => onChange("dueDate", e.target.value)}
      />
    </div>

    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="mb-0">Custom Fields</Label>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            onChange("customFields", [
              ...(data.customFields || []),
              { key: "", value: "" },
            ])
          }
        >
          <Plus className="w-3 h-3 mr-1" /> Add
        </Button>
      </div>

      {(data.customFields || []).map((field, index) => (
        <div key={`${field.key}-${index}`} className="flex gap-2">
          <Input
            placeholder="Field key"
            value={field.key}
            onChange={(e) => {
              const next = [...(data.customFields || [])];
              next[index] = { ...next[index], key: e.target.value };
              onChange("customFields", next);
            }}
          />
          <Input
            placeholder="Field value"
            value={field.value}
            onChange={(e) => {
              const next = [...(data.customFields || [])];
              next[index] = { ...next[index], value: e.target.value };
              onChange("customFields", next);
            }}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              onChange(
                "customFields",
                (data.customFields || []).filter((_, idx) => idx !== index),
              )
            }
          >
            <Trash2 className="w-4 h-4 text-zinc-400" />
          </Button>
        </div>
      ))}
    </div>
  </div>
);

const ApprovalForm = ({
  data,
  onChange,
}: {
  data: ApprovalNodeData;
  onChange: (f: string, v: any) => void;
}) => (
  <div className="space-y-4">
    <div>
      <Label>Approver Role</Label>
      <select
        className="flex h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 transition-all font-medium"
        value={data.approverRole}
        onChange={(e) => onChange("approverRole", e.target.value)}
      >
        <option value="Manager">Line Manager</option>
        <option value="HRBP">HR Business Partner</option>
        <option value="Director">Department Director</option>
        <option value="Finance">Finance Team</option>
      </select>
    </div>
    <div>
      <Label>Approval Threshold</Label>
      <Input
        type="number"
        min="1"
        value={data.threshold}
        onChange={(e) => onChange("threshold", Number(e.target.value))}
      />
    </div>
  </div>
);

const AutomatedForm = ({
  data,
  onChange,
  automations,
}: {
  data: AutomatedNodeData;
  onChange: (f: string, v: any) => void;
  automations: AutomationAction[];
}) => {
  const selectedAction = automations.find((a) => a.id === data.actionId);

  return (
    <div className="space-y-4">
      <div>
        <Label>System Action</Label>
        <select
          className="flex h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 transition-all font-medium"
          value={data.actionId}
          onChange={(e) => onChange("actionId", e.target.value)}
        >
          <option value="">Select an action...</option>
          {automations.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </select>
      </div>

      {selectedAction && (
        <div className="space-y-3 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
          <Label className="text-zinc-600">Parameters</Label>
          {selectedAction.params.map((param) => (
            <div key={param}>
              <Label className="text-[10px] text-zinc-400 capitalize">
                {param}
              </Label>
              <Input
                value={data.params?.[param] || ""}
                onChange={(e) =>
                  onChange("params", {
                    ...data.params,
                    [param]: e.target.value,
                  })
                }
                placeholder={`Enter ${param}...`}
                className="h-8 text-xs"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const EndForm = ({
  data,
  onChange,
}: {
  data: EndNodeData;
  onChange: (f: string, v: any) => void;
}) => (
  <div className="space-y-4">
    <div>
      <Label>Completion Message</Label>
      <Input
        value={data.endMessage}
        onChange={(e) => onChange("endMessage", e.target.value)}
      />
    </div>
    <div className="flex items-center gap-3 py-2">
      <input
        type="checkbox"
        id="showSummary"
        className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
        checked={data.showSummary}
        onChange={(e) => onChange("showSummary", e.target.checked)}
      />
      <Label htmlFor="showSummary" className="mb-0 cursor-pointer">
        Generate Final Summary
      </Label>
    </div>
  </div>
);
