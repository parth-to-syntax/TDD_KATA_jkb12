import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const variants = {
  primary:
    'bg-[#E66A3D] text-[#171A1D] font-semibold hover:bg-[#ed7b52] active:bg-[#d55c31] shadow-lg shadow-[#E66A3D]/15',
  secondary:
    'bg-[#23272C] text-[#F4EFE6] hover:bg-[#2C3137] border border-[#343A40]',
  ivory:
    'bg-[#F4EFE6] text-[#171A1D] font-semibold hover:bg-[#ebe3d5]',
  ghost:
    'bg-transparent text-[#B9C0B5] hover:bg-[#23272C] hover:text-[#F4EFE6]',
  outline:
    'bg-transparent border border-[#343A40] text-[#F4EFE6] hover:bg-[#23272C]',
};

const sizes = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
};

export const Button = forwardRef(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      type = 'button',
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E66A3D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171A1D] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
