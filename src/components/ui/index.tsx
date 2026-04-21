import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary: 'bg-[#3b82f6] text-white hover:bg-[#2563eb] transition-all active:scale-[0.98]',
      secondary: 'bg-white border border-[#e2e8f0] text-[#1e293b] hover:bg-[#f8fafc]',
      outline: 'border border-[#e2e8f0] bg-white text-[#1e293b] hover:bg-[#f8fafc]',
      ghost: 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#1e293b]',
      danger: 'bg-red-500 text-white hover:bg-red-600',
    };

    const sizes = {
      sm: 'px-2 py-1 text-[10px] font-semibold rounded',
      md: 'px-3 py-1.5 text-[12px] font-semibold rounded-[4px]',
      lg: 'px-4 py-2 text-[14px] font-semibold rounded-md',
      icon: 'p-1.5 rounded',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap outline-none disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#3b82f6]',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'flex h-8 w-full rounded-[4px] border border-[#e2e8f0] bg-white px-2 py-1.5 text-[12px] placeholder:text-[#94a3b8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3b82f6] disabled:cursor-not-allowed disabled:opacity-50 transition-all mb-3',
          className
        )}
        {...props}
      />
    );
  }
);

export const Label = ({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label
    className={cn('text-[11px] font-bold text-[#64748b] mb-1 block', className)}
    {...props}
  />
);

export const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('rounded-[8px] border border-[#e2e8f0] bg-white shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] overflow-hidden', className)}
    {...props}
  />
);
