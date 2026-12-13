import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const variants = {
  primary:
    'bg-[#F5F5F5] text-[#080808] font-semibold hover:bg-[#E5E5E5] active:bg-[#D4D4D4] shadow-lg shadow-[#F5F5F5]/15',
  secondary:
    'bg-[#181818] text-[#F5F5F5] hover:bg-[#2C3137] border border-[#292929]',
  ivory:
    'bg-[#F5F5F5] text-[#080808] font-semibold hover:bg-[#ebe3d5]',
  ghost:
    'bg-transparent text-[#929292] hover:bg-[#181818] hover:text-[#F5F5F5]',
  outline:
    'bg-transparent border border-[#292929] text-[#F5F5F5] hover:bg-[#181818]',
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
          'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer',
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
