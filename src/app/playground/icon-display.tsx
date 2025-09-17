"use client";

import { useState } from "react";
import * as icons from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface IconDisplayProps {
    iconName: string;
}

export const IconDisplay = ({ iconName }: IconDisplayProps) => {
    const { toast } = useToast();
    const IconComponent = (icons as any)[iconName];
    const [copied, setCopied] = useState(false);

    if (!IconComponent) {
        return null;
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: `Copied "${text}"` });
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="flex flex-col items-center justify-center gap-1 p-2 rounded-md hover:bg-muted text-muted-foreground aspect-square">
                    <IconComponent className="h-6 w-6" />
                    <p className="text-xs truncate w-full text-center">{iconName}</p>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => copyToClipboard(iconName)}>Copy Name</DropdownMenuItem>
                <DropdownMenuItem onClick={() => copyToClipboard(`<${iconName} />`)}>Copy JSX</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
