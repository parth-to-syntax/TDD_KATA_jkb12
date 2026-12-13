import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export const Input = forwardRef(({ className, type = 'text', ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[#292929] bg-[#111111] px-3.5 py-2 text-sm text-[#F5F5F5] placeholder:text-[#737373] transition-colors focus-visible:outline-none focus-visible:border-[#F5F5F5] focus-visible:ring-2 focus-visible:ring-[#F5F5F5]/25 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
});

Input.displayName = 'Input';
