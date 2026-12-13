import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export const Input = forwardRef(({ className, type = 'text', ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[#2E3339] bg-[#121518] px-3.5 py-2 text-sm text-[#F4EFE6] placeholder:text-[#6C737A] transition-colors focus-visible:outline-none focus-visible:border-[#E66A3D] focus-visible:ring-2 focus-visible:ring-[#E66A3D]/25 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
});

Input.displayName = 'Input';
