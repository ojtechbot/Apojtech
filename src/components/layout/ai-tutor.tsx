
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Send, X, Loader } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { startChat } from '@/ai/flows/tutor-chat-flow';
import { useAuth } from '@/hooks/use-auth';

interface Message {
    role: 'user' | 'bot';
    text: string;
}

export function AiTutor() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();


    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const history = messages.map(m => ({
                role: m.role,
                content: [{ text: m.text }],
            }));

            const response = await startChat({ 
                history, 
                message: input, 
                studentInfo: user ? {
                    name: user.displayName || 'Student',
                    email: user.email || 'Not available'
                } : undefined
            });
            const botMessage: Message = { role: 'bot', text: response.reply };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            const errorMessage: Message = { role: 'bot', text: 'Sorry, I encountered an error. Please try again.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="fixed bottom-24 right-4 z-50"
                    >
                        <Card className="w-80 h-[28rem] shadow-2xl flex flex-col">
                            <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
                                <CardTitle className="text-lg flex items-center gap-2 font-headline">
                                    <Bot className="text-primary" />
                                    AI Tutor
                                </CardTitle>
                                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0 flex-1 flex flex-col">
                                <ScrollArea className="flex-1 p-4">
                                    <div className="space-y-4">
                                    {messages.length === 0 && (
                                        <div className="text-center text-muted-foreground text-sm py-8">
                                            Ask me anything about your courses!
                                        </div>
                                    )}
                                    {messages.map((message, index) => (
                                        <div
                                            key={index}
                                            className={`flex items-start gap-2 ${
                                                message.role === 'user' ? 'justify-end' : ''
                                            }`}
                                        >
                                            {message.role === 'bot' && (
                                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                                    <Bot className="w-5 h-5 text-primary" />
                                                </div>
                                            )}
                                            <div
                                                className={`rounded-lg px-3 py-2 text-sm max-w-xs ${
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
                                <div className="p-4 border-t">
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
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            <Button
                size="icon"
                className="fixed bottom-4 right-4 rounded-full h-14 w-14 shadow-2xl z-40"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
            </Button>
        </>
    );
}
