import { cn } from '../../lib/utils';

export function Label({ className, htmlFor, children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        'block text-xs font-semibold uppercase tracking-wider text-[#929292] mb-2',
        className
      )}
      {...props}
    >
      {children}
    </label>
  );
}
