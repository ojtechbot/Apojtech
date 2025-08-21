
"use client";

import { Logo } from "@/components/icons";

export function AppPreloader() {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background">
      <style jsx>{`
        .loader {
          color: hsl(var(--primary));
          width: 60px;
          height: 60px;
          border-radius: 50%;
          position: relative;
          animation: sk-rotate 1s linear infinite;
        }
        .loader::before,
        .loader::after {
          content: "";
          box-sizing: border-box;
          position: absolute;
          inset: 0px;
          border-radius: 50%;
          border: 6px solid hsl(var(--foreground));
          animation: sk-bounce 2s ease-in-out infinite;
        }
        .loader::after {
          border-color: hsl(var(--primary));
          animation-delay: -1s;
        }

        @keyframes sk-rotate {
          100% {
            transform: rotate(360deg);
          }
        }
        @keyframes sk-bounce {
          0%,
          100% {
            transform: scale(0);
          }
          50% {
            transform: scale(1);
          }
        }
      `}</style>
      <div className="loader"></div>
    </div>
  );
}
