
"use client";

import { useState, useEffect } from "react";
import { Logo } from "@/components/icons";

export function AppPreloader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500); 

    return () => clearTimeout(timer);
  }, []);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-background text-foreground">
      <div className="flex items-center gap-4">
        <Logo className="h-12 w-12 text-primary animate-pulse" />
        <span className="text-2xl font-bold font-headline">APOJ LMS Lite</span>
      </div>
      <p className="mt-4 text-muted-foreground">Loading your learning experience...</p>
    </div>
  );
}
