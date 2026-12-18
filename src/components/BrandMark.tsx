export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#173D5B" />
      <path
        d="M8 19.5C8 14.5 11.5 11 16 11C20.5 11 24 14.5 24 19.5"
        stroke="#EAF2FB"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M11 22.5H21"
        stroke="#E58B65"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="8.5" r="1.75" fill="#E58B65" />
    </svg>
  );
}
