import { useCallback, useEffect, useState } from "react";
import { mockApi } from "../../services/mockApi";
import { useWorkflowStore } from "../../store/useWorkflowStore";
import { SimulationResult } from "../../types/workflow";
import { Button } from "../ui";

export const SimulatorPanel = () => {
  const { nodes, edges } = useWorkflowStore();
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const runSimulation = useCallback(async () => {
    setIsRunning(true);
    setResult(null);

    try {
      const payload = {
        nodes: nodes.map((node) => ({
          ...node,
          data: {
            ...node.data,
            errors: undefined,
          },
        })),
        edges,
      };

      const simulation = await mockApi.postSimulate(payload);
      setResult(simulation);
    } catch {
      setResult({
        success: false,
        steps: [],
        error: "Unexpected simulation error",
      });
    } finally {
      setIsRunning(false);
    }
  }, [nodes, edges]);

  useEffect(() => {
    const listener = () => {
      void runSimulation();
    };

    window.addEventListener("workflow:simulate", listener);
    return () => window.removeEventListener("workflow:simulate", listener);
  }, [runSimulation]);

  return (
    <footer className="h-[160px] bg-white border-t border-[#e2e8f0] flex flex-col z-20">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#f1f5f9] shrink-0">
        <div className="flex items-center gap-3">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
            Simulation Sandbox
          </h3>
          <span className="text-[10px] text-[#94a3b8] font-medium">
            {result ? `${result.steps.length} Steps Executed` : "System Idle"}
            {result?.error ? ` • 1 Error` : result ? " • 0 Errors" : ""}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[10px]"
            disabled={isRunning}
            onClick={runSimulation}
          >
            {isRunning ? "Processing..." : "Run Simulation"}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-white">
        {!result && !isRunning && (
          <div className="log-entry font-mono text-[11px] text-[#94a3b8]">
            [SYSTEM] Ready for simulation. Connect your graph and click Run.
          </div>
        )}

        {isRunning && (
          <div className="log-entry font-mono text-[11px] text-[#3b82f6] animate-pulse">
            [WAIT] Simulation in progress...
          </div>
        )}

        {result && (
          <div className="space-y-1">
            <div className="log-entry font-mono text-[11px]">
              <span className="text-[#94a3b8]">
                [{new Date().toLocaleTimeString("en-GB")}]
              </span>
              <span className="text-[#3b82f6] font-bold">INFO</span>
              <span>Parsing graph structure... Validated.</span>
            </div>

            {result.steps.map((step, idx) => (
              <div key={idx} className="log-entry font-mono text-[11px]">
                <span className="text-[#94a3b8]">
                  [{new Date(step.timestamp).toLocaleTimeString("en-GB")}]
                </span>
                <span className="text-[#10b981] font-bold">STEP</span>
                <span className="text-[#1e293b]">
                  Node: {step.nodeLabel} ({step.nodeId.split("-")[0]}) {"->"}{" "}
                  Success.
                </span>
              </div>
            ))}

            {result.error && (
              <div className="log-entry font-mono text-[11px]">
                <span className="text-[#94a3b8]">
                  [{new Date().toLocaleTimeString("en-GB")}]
                </span>
                <span className="text-red-500 font-bold">FAIL</span>
                <span className="text-red-600">{result.error}</span>
              </div>
            )}

            {(result.validationErrors || []).map((validationError, idx) => (
              <div
                key={`${validationError}-${idx}`}
                className="log-entry font-mono text-[11px]"
              >
                <span className="text-[#94a3b8]">
                  [{new Date().toLocaleTimeString("en-GB")}]
                </span>
                <span className="text-amber-600 font-bold">RULE</span>
                <span className="text-amber-700">{validationError}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
};
