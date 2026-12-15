import type { CSSProperties } from "react";

interface IconProps {
  style?: CSSProperties;
}

export function SaveIcon({ style }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      style={style}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 3.75H6.912a2.25 2.25 0 0 0-2.154 1.35,2.25 2.25 0 0 0-.534 1.65v4.659A2.25 2.25 0 0 0 6.912 12H9m0 0V5.25a2.25 2.25 0 0 1 2.25-2.25h2.25m0 0a2.25 2.25 0 0 1 2.25 2.25v4.659a2.25 2.25 0 0 1-.534 1.65A2.25 2.25 0 0 1 14.088 12H9m0 0V5.25a2.25 2.25 0 0 1 2.25-2.25h2.25M9 12a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3M9 12h6"
      />
    </svg>
  );
}