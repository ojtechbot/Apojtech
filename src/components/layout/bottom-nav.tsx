
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ClipboardCheck, FileText, Award, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/quizzes", label: "Quizzes", icon: ClipboardCheck },
  { href: "/assignments", label: "Assignments", icon: FileText },
  { href: "/scores", label: "Scores", icon: Award },
  { href: "/profile/settings", label: "Me", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 sm:hidden">
      <div className="relative flex items-center h-16 gap-2 rounded-full bg-background/80 p-2 shadow-lg ring-1 ring-black/5 backdrop-blur-md">
        {navItems.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors w-14 h-14 rounded-full",
                isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="active-bottom-nav-indicator"
                  className="absolute inset-0 bg-primary/10 rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <item.icon className="h-5 w-5" />
              <span className="sr-only">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
