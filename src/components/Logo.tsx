export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="8"
          fill="#0F172A"
          stroke="#1E293B"
          strokeWidth="1.5"
        />
        <circle cx="14.5" cy="14.5" r="7.5" stroke="#38BDF8" strokeWidth="2" />
        <path
          d="M12.5 11.8L9.8 14.5L12.5 17.2"
          stroke="#60A5FA"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16.5 11.8L19.2 14.5L16.5 17.2"
          stroke="#A78BFA"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.2 20.2L24.5 24.5"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-slate-100">
          Code<span className="text-cyan-400">Lens</span>
        </span>
      )}
    </div>
  );
}
