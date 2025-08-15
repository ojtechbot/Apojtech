
"use client";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { ScrollArea } from "../ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function NotificationCenter() {
    const { notifications, hasUnread, markAllAsRead } = useNotifications();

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
                        {notifications.length > 0 && (
                            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                                <CheckCheck className="mr-2 h-4 w-4" />
                                Mark all as read
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="p-0">
                         <ScrollArea className="h-96">
                            {notifications.length > 0 ? (
                                <div className="divide-y">
                                {notifications.map((notification) => {
                                    const Wrapper = notification.path ? Link : 'div';
                                    const props = notification.path ? { href: notification.path } : {};

                                    return (
                                        <Wrapper key={notification.id} {...props}>
                                            <div className={cn("p-4 space-y-1 hover:bg-muted/50 cursor-pointer", !notification.read && "bg-primary/5")}>
                                                <p className="font-semibold">{notification.title}</p>
                                                <p className="text-sm text-muted-foreground">{notification.description}</p>
                                                <p className="text-xs text-muted-foreground/80">{new Date(notification.timestamp).toLocaleString()}</p>
                                            </div>
                                        </Wrapper>
                                    )
                                })}
                                </div>
                            ) : (
                                <div className="text-center text-muted-foreground p-8">
                                    <p>You have no new notifications.</p>
                                </div>
                            )}
                         </ScrollArea>
                    </CardContent>
                </Card>
            </PopoverContent>
        </Popover>
    );
}
