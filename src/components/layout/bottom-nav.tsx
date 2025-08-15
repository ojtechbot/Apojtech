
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
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background shadow-t sm:hidden">
      <div className="flex h-16 items-center justify-around relative">
        {navItems.map((item, index) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const isCenter = index === 2;

          if (isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative -top-5 z-20"
              >
                <motion.div
                  className={cn(
                    "flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors",
                    isActive ? "bg-primary" : "bg-muted text-muted-foreground"
                  )}
                  whileTap={{ scale: 0.9 }}
                >
                  <item.icon className="h-6 w-6" />
                </motion.div>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={cn(
                "relative z-10 flex flex-col items-center gap-1 p-2 text-xs font-medium transition-colors w-16 h-full justify-center",
                isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="active-bottom-nav-indicator"
                  className="absolute inset-x-0 top-0 h-full bg-primary/10"
                  style={{ borderRadius: '0 0 12px 12px' }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
