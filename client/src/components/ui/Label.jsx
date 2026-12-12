import { cn } from '../../lib/utils';

export function Label({ className, htmlFor, children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        'block text-sm font-medium text-slate-200 mb-1.5',
        className
      )}
      {...props}
    >
      {children}
    </label>
  );
}
