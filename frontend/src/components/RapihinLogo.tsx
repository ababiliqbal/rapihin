interface RapihinLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md";
}

export function RapihinLogo({
  variant = "dark",
  size = "md",
}: Readonly<RapihinLogoProps>) {
  const isLight = variant === "light";
  const boxClasses =
    size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const textClasses = size === "sm" ? "text-lg" : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`inline-flex items-center justify-center ${boxClasses} ${
          isLight
            ? "bg-white/15 ring-1 ring-white/25"
            : "bg-[#2C5E4F] shadow-xs"
        }`}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="3.5"
            y="3.5"
            width="7"
            height="7"
            rx="2"
            fill="#FFFFFF"
          />
          <rect
            x="13.5"
            y="3.5"
            width="7"
            height="7"
            rx="2"
            fill="#FFFFFF"
            fillOpacity="0.45"
          />
          <rect
            x="3.5"
            y="13.5"
            width="7"
            height="7"
            rx="2"
            fill="#FFFFFF"
            fillOpacity="0.65"
          />
          <path
            d="M14 17.2L16.3 19.5L20.5 14.5"
            stroke="#FFFFFF"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={`${textClasses} font-bold tracking-tight ${
          isLight ? "text-white" : "text-[#16241F]"
        }`}
      >
        Rapihin
      </span>
    </span>
  );
}
