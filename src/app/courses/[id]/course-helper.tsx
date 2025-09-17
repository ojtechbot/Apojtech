
"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Send, X, Loader, ArrowDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { startChat, type Message } from '@/ai/flows/tutor-chat-flow';
import { useAuth } from '@/hooks/use-auth';
import type { Course } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface CourseHelperProps {
    course: Course;
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
}

export function CourseHelper({ course, isOpen, onOpenChange }: CourseHelperProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const [showScrollToBottom, setShowScrollToBottom] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setTimeout(scrollToBottom, 100);
        } else {
            // Optional: clear messages when closed, or could persist them
            // setMessages([]); 
        }
    }, [isOpen]);

    const scrollToBottom = () => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTo({
                    top: viewport.scrollHeight,
                    behavior: 'smooth',
                });
            }
        }
    };

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        const isAtBottom = scrollHeight - scrollTop <= clientHeight + 10;
        setShowScrollToBottom(!isAtBottom);
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        try {
            const history = messages.map(m => ({
                role: m.role,
                content: [{ text: m.text }],
            }));
            
            const response = await startChat({ 
                history, 
                message: currentInput, 
                studentInfo: user ? {
                    name: user.displayName || 'Student',
                    email: user.email || 'Not available'
                } : undefined,
                courseContext: {
                    courseTitle: course.title,
                    courseDescription: course.description
                }
            });
            const botMessage: Message = { role: 'bot', text: response.reply };
            setMessages(prev => [...prev, botMessage]);

        } catch (error) {
            const errorMessage: Message = { role: 'bot', text: 'Sorry, I encountered an error. Please try again.' };
             setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
            setTimeout(() => scrollToBottom(), 100);
        }
    };
    
    return (
         <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-0 gap-0">
                <DialogHeader className="p-4 border-b">
                    <DialogTitle className="flex items-center gap-2 font-headline">
                        <Bot className="text-primary"/>
                        Course Helper: {course.title}
                    </DialogTitle>
                    <DialogDescription>
                        Ask any questions about this course.
                    </DialogDescription>
                </DialogHeader>
                 <div className="flex-1 flex flex-col relative overflow-hidden">
                    <div className="flex-1 relative overflow-y-auto">
                        <ScrollArea className="h-full" onScroll={handleScroll} ref={scrollAreaRef}>
                            <div className="space-y-4 p-4">
                                {messages.length === 0 && (
                                    <div className="text-center text-muted-foreground text-sm py-8">
                                        Ask me anything about "{course.title}"!
                                    </div>
                                )}
                                {messages.map((message, index) => (
                                    <div
                                        key={index}
                                        className={`flex items-start gap-2.5 ${
                                            message.role === 'user' ? 'justify-end' : ''
                                        }`}
                                    >
                                        {message.role === 'bot' && (
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                                <Bot className="w-5 h-5 text-primary" />
                                            </div>
                                        )}
                                        <div
                                            className={`rounded-lg px-3 py-2 text-sm max-w-[80%] break-words ${
                                                message.role === 'user'
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted'
                                            }`}
                                        >
                                            {message.text}
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex items-start gap-2">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                            <Bot className="w-5 h-5 text-primary" />
                                        </div>
                                         <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                                            <Loader className="w-4 h-4 animate-spin" />
                                         </div>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                        <AnimatePresence>
                        {showScrollToBottom && (
                            <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:10}} className="absolute bottom-4 right-4">
                                <Button size="icon" className="rounded-full shadow-lg" onClick={scrollToBottom}>
                                    <ArrowDown className="h-5 w-5"/>
                                </Button>
                            </motion.div>
                        )}
                        </AnimatePresence>
                    </div>
                    <div className="p-4 border-t bg-background">
                        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask a question..."
                                className="flex-1"
                                disabled={isLoading}
                            />
                            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
