
"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "../ui/sidebar";
import { LifeBuoy, LogOut, User, LogIn, Crown, Bot } from "lucide-react";
import { Logo } from "../icons";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { ThemeToggle } from "./theme-toggle";
import { NotificationCenter } from "./notification-center";
import { AiTutor } from "./ai-tutor";


export function Header() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      router.push("/auth");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Logout Failed",
        description: error.message || "An unknown error occurred.",
      });
    }
  };

  const getFallback = () => {
    if (!user) return 'U';
    if (user.displayName) {
        return user.displayName.charAt(0).toUpperCase();
    }
    if (user.email) {
        return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  }

  const isAdmin = user && user.email === "aziptechinc@gmail.com";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-card px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <SidebarTrigger className="sm:hidden" />
      <div className="flex items-center gap-2 md:hidden">
        <Link href="/">
          <Logo className="h-7 w-7 text-primary" />
          <span className="sr-only">APOJ LMS Lite</span>
        </Link>
      </div>

      <div className="relative ml-auto flex-1 md:grow-0">
        {/* Can be used for a search bar later */}
      </div>
      <ThemeToggle />
      {user && <NotificationCenter />}
      {user && <AiTutor />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="overflow-hidden rounded-full"
            disabled={loading}
          >
            <Avatar>
              {user && <AvatarImage src={user.photoURL || ""} alt={user.displayName || "User"} />}
              <AvatarFallback>{loading ? '' : getFallback()}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {user ? (
            <>
              <DropdownMenuLabel>
                {isAdmin && <span className="text-xs text-amber-500 font-bold flex items-center gap-1 mb-1"><Crown size={14}/>Admin</span>}
                {user.displayName || user.email}
                </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/profile/settings">
                <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem>
                <LifeBuoy className="mr-2 h-4 w-4" />
                <span>Support</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuLabel>Guest</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/auth">
                <DropdownMenuItem>
                  <LogIn className="mr-2 h-4 w-4" />
                  <span>Student Sign In</span>
                </DropdownMenuItem>
              </Link>
              <Link href="/admin/login">
                <DropdownMenuItem>
                  <LogIn className="mr-2 h-4 w-4" />
                  <span>Admin Sign In</span>
                </DropdownMenuItem>
              </Link>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
