import { cn } from '../../lib/utils';

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#292929] bg-[#111111] shadow-2xl shadow-black/40',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
