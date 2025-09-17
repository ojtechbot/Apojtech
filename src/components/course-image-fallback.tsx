
"use client";

import { BookOpen } from "lucide-react";
import React from 'react';

function stringToHslColor(str: string, s: number, l: number): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = hash % 360;
  return `hsl(${h}, ${s}%, ${l}%)`;
}

interface CourseImageFallbackProps {
  title: string;
  icon?: React.ReactNode;
}

export function CourseImageFallback({ title, icon = <BookOpen /> }: CourseImageFallbackProps) {
  const bgColor = stringToHslColor(title, 40, 95);
  const darkBgColor = stringToHslColor(title, 20, 15);
  const iconColor = stringToHslColor(title, 50, 60);
  const darkIconColor = stringToHslColor(title, 40, 70);

  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{
        // @ts-ignore
        '--bg-color': bgColor,
        '--dark-bg-color': darkBgColor,
        '--icon-color': iconColor,
        '--dark-icon-color': darkIconColor,
      }}
    >
        <div className="w-full h-full bg-[--bg-color] dark:bg-[--dark-bg-color] flex items-center justify-center">
            <div className="absolute -bottom-10 -right-10 w-32 h-32 text-[--icon-color] dark:text-[--dark-icon-color] opacity-20 transform-gpu rotate-[-20deg]">
                {React.cloneElement(icon as React.ReactElement, { className: 'w-full h-full' })}
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-center p-4 text-[--icon-color] dark:text-[--dark-icon-color] drop-shadow-sm">
                {title}
            </h3>
        </div>
    </div>
  );
}

    