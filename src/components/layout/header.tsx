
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
import { LifeBuoy, LogOut, User, LogIn } from "lucide-react";
import { Logo } from "../icons";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const hideForRoutes = ["/admin/login", "/signin", "/signup"];
  
  if (hideForRoutes.includes(pathname)) {
    return null;
  }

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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="overflow-hidden rounded-full"
          >
            <Avatar>
              <AvatarImage
                src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
                alt="User"
              />
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Admin</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <User className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <LifeBuoy className="mr-2 h-4 w-4" />
            <span>Support</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
           <Link href="/signin">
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
          <DropdownMenuItem>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Logout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
