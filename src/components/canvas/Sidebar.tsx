import React from 'react';
import { Play, CheckCircle2, UserCircle, Zap, Ban, GripVertical } from 'lucide-react';
import { NodeType } from '../../types/workflow';
import { cn } from '../../lib/utils';

const NODE_TEMPLATES: { type: NodeType; label: string; icon: React.ReactNode; color: string }[] = [
  { type: 'start', label: 'Start Event', icon: <Play className="w-4 h-4" />, color: 'bg-emerald-500' },
  { type: 'task', label: 'Human Task', icon: <UserCircle className="w-4 h-4" />, color: 'bg-blue-500' },
  { type: 'approval', label: 'Approval Step', icon: <CheckCircle2 className="w-4 h-4" />, color: 'bg-amber-500' },
  { type: 'automated', label: 'Utility Box', icon: <Zap className="w-4 h-4" />, color: 'bg-purple-500' },
  { type: 'end', label: 'End Event', icon: <Ban className="w-4 h-4" />, color: 'bg-rose-500' },
];

export const Sidebar = () => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-[200px] border-r border-[#e2e8f0] bg-white p-4 flex flex-col gap-6 h-full z-20">
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-3 px-1">
          Node Library
        </h3>
        <div className="grid gap-1.5 px-1">
          {NODE_TEMPLATES.map((node) => (
            <div
              key={node.type}
              className="group flex items-center gap-2 bg-[#f8fafc] p-2 rounded-[6px] border border-[#e2e8f0] cursor-grab active:cursor-grabbing hover:border-[#3b82f6] hover:bg-[#eff6ff] transition-all"
              onDragStart={(event) => onDragStart(event, node.type)}
              draggable
            >
              <div className={cn("w-2.5 h-2.5 shrink-0 rounded-sm", node.color.replace('bg-', 'bg-[#').replace('-500', ']').replace('emerald', '10b981').replace('blue', '3b82f6').replace('amber', 'eab308').replace('purple', 'a855f7').replace('rose', 'ef4444'))} />
              <span className="text-[12px] font-medium text-[#1e293b]">
                {node.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto">
        <p className="text-[10px] text-[#94a3b8] leading-tight px-1 font-medium italic">
          Drag components to canvas to build your logic.
        </p>
      </div>
    </div>
  );
};
