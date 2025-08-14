
"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/hooks/use-auth";

export function WelcomeBanner() {
    const { user } = useAuth();
    
    return (
        <Card className="bg-gradient-to-r from-primary/10 to-primary/20 border-primary/20 overflow-hidden">
            <div className="p-6 md:p-8 grid md:grid-cols-2 items-center gap-8">
                <div className="space-y-4">
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground font-headline">
                       Welcome back, {user?.displayName || 'Student'}!
                    </h1>
                    <p className="text-base sm:text-lg text-muted-foreground">
                        Ready to learn something new today? Dive into our courses and continue your journey.
                    </p>
                    <div className="relative">
                        <Input placeholder="Search for courses..." className="pr-10 h-12" />
                        <Button size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" variant="ghost">
                            <Search className="h-5 w-5"/>
                        </Button>
                    </div>
                </div>
                 <div className="hidden md:block">
                    <Image 
                        src="https://placehold.co/600x400.png"
                        data-ai-hint="abstract geometric"
                        alt="Welcome Banner"
                        width={600}
                        height={400}
                        className="rounded-lg object-cover"
                    />
                </div>
            </div>
        </Card>
    )
}
