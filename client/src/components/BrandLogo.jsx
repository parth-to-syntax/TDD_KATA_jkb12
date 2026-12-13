import { cn } from '../lib/utils';

export function BrandLogo({ className, showWordmark = true }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill="#202428"
          stroke="#2E3338"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="16" r="9" stroke="#E66A3D" strokeWidth="2.2" />
        <path
          d="M16 10L17.9 14.1L22 16L17.9 17.9L16 22L14.1 17.9L10 16L14.1 14.1L16 10Z"
          fill="#D7B56D"
        />
      </svg>
      {showWordmark && (
        <span className="font-bold tracking-tight text-lg text-[#F4EFE6]">
          OVATION
        </span>
      )}
    </span>
  );
}
