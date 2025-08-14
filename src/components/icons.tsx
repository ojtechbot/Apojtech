import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>APOJ LMS Lite Logo</title>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 20V12c0-2.2 1.8-4 4-4s4 1.8 4 4v8" />
      <path d="M7 12h10" />
    </svg>
  );
}
