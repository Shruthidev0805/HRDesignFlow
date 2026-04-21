import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Play, CheckCircle2, UserCircle, Zap, Ban, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { WorkflowNodeData } from '../../types/workflow';

const ICON_MAP = {
  start: <Play className="w-5 h-5 text-emerald-500" />,
  task: <UserCircle className="w-5 h-5 text-blue-500" />,
  approval: <CheckCircle2 className="w-5 h-5 text-amber-500" />,
  automated: <Zap className="w-5 h-5 text-purple-500" />,
  end: <Ban className="w-5 h-5 text-rose-500" />,
};

const CustomNode = ({ data, selected }: NodeProps<WorkflowNodeData>) => {
  const { label, type, description, errors } = data;
  const hasErrors = errors && errors.length > 0;

  const BADGE_STYLES = {
    start: 'bg-[#dcfce7] text-[#166534]',
    task: 'bg-[#dbeafe] text-[#1e40af]',
    approval: 'bg-[#fef9c3] text-[#854d0e]',
    automated: 'bg-[#f3e8ff] text-[#6421a8]',
    end: 'bg-[#fee2e2] text-[#991b1b]',
  };

  return (
    <div
      className={cn(
        'group relative w-[160px] rounded-[8px] bg-white p-2.5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] border-2 transition-all',
        selected ? 'border-[#3b82f6] shadow-md ring-1 ring-[#3b82f6]' : 'border-[#e2e8f0]',
        hasErrors && 'node-error shadow-red-100'
      )}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className={cn(
            "text-[9px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded-[4px]",
            BADGE_STYLES[type]
          )}>
            {type}
          </span>
          {hasErrors && (
            <div className="flex items-center text-red-500 animate-pulse">
               <AlertCircle className="w-3 h-3" />
            </div>
          )}
        </div>
        
        <div className="overflow-hidden">
          <h4 className="text-[11px] font-bold text-[#1e293b] leading-tight truncate">
            {label}
          </h4>
          {description && (
            <p className="text-[10px] text-[#64748b] leading-tight mt-0.5 line-clamp-1 font-medium">
              {description}
            </p>
          )}
        </div>

        {hasErrors && (
          <div className="mt-1 flex flex-col gap-0.5 border-t border-red-50 pt-1.5">
            {errors.map((err, i) => (
              <p key={i} className="text-[8px] font-bold text-red-500 leading-tight">
                • {err}
              </p>
            ))}
          </div>
        )}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className={cn(
          '!h-2 !w-2 !-left-[5px] !bg-[#94a3b8] !border-2 !border-white !rounded-full',
          type === 'start' && '!hidden'
        )}
      />

      <Handle
        type="source"
        position={Position.Right}
        className={cn(
          '!h-2 !w-2 !-right-[5px] !bg-[#94a3b8] !border-2 !border-white !rounded-full',
          type === 'end' && '!hidden'
        )}
      />
    </div>
  );
};

export default memo(CustomNode);
