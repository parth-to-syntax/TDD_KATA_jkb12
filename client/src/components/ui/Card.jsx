import { cn } from '../../lib/utils';

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-800/90 bg-slate-900/75 backdrop-blur-xl shadow-2xl shadow-black/40',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
