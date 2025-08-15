
"use client";

import { useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck, Trash2, Filter, ArrowDownUp } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { ScrollArea } from "../ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function NotificationCenter() {
    const { notifications, hasUnread, markAllAsRead, deleteNotification } = useNotifications();
    const [filter, setFilter] = useState<"all" | "unread">("all");
    const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') {
            return !n.read;
        }
        return true;
    }).sort((a, b) => {
        if (sortBy === 'newest') {
            return b.timestamp - a.timestamp;
        }
        return a.timestamp - b.timestamp;
    })

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="icon" className="relative">
                    {hasUnread && (
                         <span className="absolute -top-1 -right-1 block h-3 w-3 rounded-full bg-primary ring-2 ring-background" />
                    )}
                    <Bell className="h-4 w-4" />
                    <span className="sr-only">Notifications</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0">
                <Card className="border-none shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between border-b p-4">
                        <CardTitle className="text-lg font-headline">Notifications</CardTitle>
                        {notifications.length > 0 && hasUnread && (
                            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                                <CheckCheck className="mr-2 h-4 w-4" />
                                Mark all as read
                            </Button>
                        )}
                    </CardHeader>
                    <div className="flex items-center justify-between p-2 border-b">
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                    <Filter className="mr-2 h-4 w-4"/>
                                    Filter ({filter})
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuRadioGroup value={filter} onValueChange={(value) => setFilter(value as any)}>
                                    <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
                                    <DropdownMenuRadioItem value="unread">Unread</DropdownMenuRadioItem>
                                </DropdownMenuRadioGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                    <ArrowDownUp className="mr-2 h-4 w-4"/>
                                    Sort ({sortBy})
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                               <DropdownMenuRadioGroup value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                                    <DropdownMenuRadioItem value="newest">Newest First</DropdownMenuRadioItem>
                                    <DropdownMenuRadioItem value="oldest">Oldest First</DropdownMenuRadioItem>
                                </DropdownMenuRadioGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    <CardContent className="p-0">
                         <ScrollArea className="h-96">
                            {filteredNotifications.length > 0 ? (
                                <div className="divide-y">
                                {filteredNotifications.map((notification) => {
                                    const Wrapper = notification.path ? Link : 'div';
                                    const props = notification.path ? { href: notification.path } : {};

                                    return (
                                        <Wrapper key={notification.id} {...props}>
                                            <div className={cn("p-4 space-y-1 hover:bg-muted/50 cursor-pointer group relative", !notification.read && "bg-primary/5")}>
                                                <p className="font-semibold">{notification.title}</p>
                                                <p className="text-sm text-muted-foreground">{notification.description}</p>
                                                <p className="text-xs text-muted-foreground/80">{new Date(notification.timestamp).toLocaleString()}</p>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        deleteNotification(notification.id);
                                                    }}
                                                >
                                                    <Trash2 className="h-3 w-3 text-muted-foreground" />
                                                </Button>
                                            </div>
                                        </Wrapper>
                                    )
                                })}
                                </div>
                            ) : (
                                <div className="text-center text-muted-foreground p-8">
                                    <p>You have no notifications.</p>
                                </div>
                            )}
                         </ScrollArea>
                    </CardContent>
                </Card>
            </PopoverContent>
        </Popover>
    );
}
