/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Redo2, Undo2 } from "lucide-react";
import { useEffect } from "react";
import { Sidebar } from "./components/canvas/Sidebar";
import { WorkflowCanvas } from "./components/canvas/WorkflowCanvas";
import { PropertyPanel } from "./components/panel/PropertyPanel";
import { SimulatorPanel } from "./components/panel/SimulatorPanel";
import { Button } from "./components/ui";
import { useWorkflowStore } from "./store/useWorkflowStore";

export default function App() {
  const { undo, redo, past, future, validateNodes } = useWorkflowStore();

  const handleSimulateClick = () => {
    window.dispatchEvent(new CustomEvent("workflow:simulate"));
  };

  useEffect(() => {
    validateNodes();
  }, [validateNodes]);

  return (
    <div className="flex h-screen w-full bg-[#f1f5f9] overflow-hidden font-sans text-[#1e293b] selection:bg-[#3b82f6] selection:text-white">
      <Sidebar />

      <main className="flex-1 relative flex flex-col min-w-0">
        <header className="h-12 border-b border-[#e2e8f0] flex items-center justify-between px-4 bg-white z-30">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-[#3b82f6] text-sm tracking-tight">
              FLOW
            </span>
            <span className="font-normal text-sm tracking-tight text-zinc-900">
              DESIGNER
            </span>
            <span className="ml-3 text-[11px] text-[#94a3b8] font-mono tracking-tight uppercase">
              HR_ONBOARDING_V2.JSON
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 mr-4 border-r border-[#e2e8f0] pr-4">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={undo}
                disabled={past.length === 0}
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={redo}
                disabled={future.length === 0}
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex -space-x-1.5 mr-4 scale-90">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-6 h-6 rounded-full border border-white bg-zinc-100 flex items-center justify-center overflow-hidden"
                >
                  <img
                    src={`https://picsum.photos/seed/user${i}/24/24`}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))}
            </div>
            <Button variant="secondary" size="sm" onClick={validateNodes}>
              Validate
            </Button>
            <Button variant="primary" size="sm" onClick={handleSimulateClick}>
              Simulate Workflow
            </Button>
          </div>
        </header>

        <div className="flex-1 relative overflow-hidden bg-[#f8fafc]">
          <WorkflowCanvas />
        </div>

        <SimulatorPanel />
      </main>

      <PropertyPanel />
    </div>
  );
}
