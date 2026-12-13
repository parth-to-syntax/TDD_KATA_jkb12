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
        <path
          d="M3 10.5C3 9.4 3.9 8.5 5 8.5H27C28.1 8.5 29 9.4 29 10.5V13.5C27.62 13.5 26.5 14.62 26.5 16C26.5 17.38 27.62 18.5 29 18.5V21.5C29 22.6 28.1 23.5 27 23.5H5C3.9 23.5 3 22.6 3 21.5V18.5C4.38 18.5 5.5 17.38 5.5 16C5.5 14.62 4.38 13.5 3 13.5V10.5Z"
          fill="#F5F5F5"
        />
        <line
          x1="21"
          y1="10.5"
          x2="21"
          y2="21.5"
          stroke="#080808"
          strokeWidth="1.6"
          strokeDasharray="2.2 2.2"
          strokeLinecap="round"
        />
        <line
          x1="9"
          y1="13.5"
          x2="17"
          y2="13.5"
          stroke="#080808"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          x1="9"
          y1="18"
          x2="15.5"
          y2="18"
          stroke="#080808"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span className="font-bold tracking-widest text-lg text-[#F5F5F5]">
          KATA
        </span>
      )}
    </span>
  );
}
