
"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Send, X, Loader, ArrowDown, MessageSquarePlus, Trash2, PanelLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { startChat, type Message } from '@/ai/flows/tutor-chat-flow';
import { useAuth } from '@/hooks/use-auth';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogTrigger, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle as AlertDialogTitleComponent, AlertDialogDescription as AlertDialogDescriptionComponent } from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';


interface Conversation {
    id: string;
    title: string;
    messages: Message[];
}

const suggestions = [
    "Got a question? Ask me anything!",
    "Need help with a concept? I'm here!",
    "Stuck on an assignment? Let's talk.",
    "Curious about a topic? Ask away!",
    "I'm here to help you learn!"
];


export function AiTutor() {
    const [isOpen, setIsOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const [showScrollToBottom, setShowScrollToBottom] = useState(false);
    const [showNotification, setShowNotification] = useState(false);
    const [showNotificationDot, setShowNotificationDot] = useState(false);
    const [suggestionText, setSuggestionText] = useState('');
    
    useEffect(() => {
        // Pick a random suggestion on component mount (client-side)
        setSuggestionText(suggestions[Math.floor(Math.random() * suggestions.length)]);

        const timer = setTimeout(() => {
            if (!isOpen) {
                setShowNotification(true);
                setShowNotificationDot(true);
            }
        }, 5000); // Show notification after 5 seconds
        
        const hideTimer = setTimeout(() => {
            setShowNotification(false);
        }, 15000); // Hide notification bubble after 15 seconds

        return () => {
            clearTimeout(timer);
            clearTimeout(hideTimer);
        };
    }, [isOpen]);

    const handleOpenTutor = () => {
        setIsOpen(!isOpen);
        if (!isOpen) {
             setShowNotification(false);
             setShowNotificationDot(false);
        }
    }


    useEffect(() => {
        if (isOpen) {
            try {
                const storedConvos = localStorage.getItem('ai-tutor-conversations');
                if (storedConvos) {
                    const parsedConvos = JSON.parse(storedConvos);
                    setConversations(parsedConvos);
                    if (parsedConvos.length > 0 && !activeConversationId) {
                        setActiveConversationId(parsedConvos[parsedConvos.length -1].id);
                    } else if (parsedConvos.length === 0) {
                        startNewChat();
                    }
                } else {
                     startNewChat();
                }
            } catch (error) {
                console.error("Failed to parse conversations from localStorage", error);
                startNewChat();
            }
             setTimeout(scrollToBottom, 100);
        }
    }, [isOpen, activeConversationId]);
    
    useEffect(() => {
        if (conversations.length > 0) {
            localStorage.setItem('ai-tutor-conversations', JSON.stringify(conversations));
        } else if (conversations.length === 0 && localStorage.getItem('ai-tutor-conversations')) {
            localStorage.removeItem('ai-tutor-conversations');
        }
    }, [conversations]);

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [activeConversationId]);

    const activeConversation = conversations.find(c => c.id === activeConversationId);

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

    const updateConversation = (convoId: string, newMessage: Message, newTitle?: string) => {
        setConversations(prev =>
            prev.map(c =>
                c.id === convoId
                    ? { ...c, title: newTitle || c.title, messages: [...c.messages, newMessage] }
                    : c
            )
        );
    };

    const handleSend = async () => {
        if (!input.trim() || !activeConversation) return;

        const userMessage: Message = { role: 'user', text: input };
        const newTitle = activeConversation.messages.length === 0 ? input.substring(0, 30) + (input.length > 30 ? '...' : '') : undefined;

        updateConversation(activeConversation.id, userMessage, newTitle);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        try {
            const history = activeConversation.messages.map(m => ({
                role: m.role,
                content: [{ text: m.text }],
            }));
            
            const response = await startChat({ 
                history, 
                message: currentInput, 
                studentInfo: user ? {
                    name: user.displayName || 'Student',
                    email: user.email || 'Not available'
                } : undefined
            });
            const botMessage: Message = { role: 'bot', text: response.reply };
            updateConversation(activeConversation.id, botMessage);

        } catch (error) {
            const errorMessage: Message = { role: 'bot', text: 'Sorry, I encountered an error. Please try again.' };
            updateConversation(activeConversation.id, errorMessage);
        } finally {
            setIsLoading(false);
            setTimeout(() => scrollToBottom(), 100);
        }
    };
    
    const startNewChat = () => {
        const newId = `convo-${Date.now()}`;
        setConversations(prev => [...prev, { id: newId, title: 'New Chat', messages: [] }]);
        setActiveConversationId(newId);
        setIsHistoryOpen(false);
    };

    const switchConversation = (id: string) => {
        setActiveConversationId(id);
        setIsHistoryOpen(false);
    }

    const deleteConversation = (id: string) => {
        setConversations(prev => prev.filter(c => c.id !== id));
        if(activeConversationId === id) {
            const remainingConversations = conversations.filter(c => c.id !== id);
            if(remainingConversations.length > 0) {
                setActiveConversationId(remainingConversations[remainingConversations.length -1].id);
            } else {
                startNewChat();
            }
        }
    }


    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <div className="fixed bottom-4 sm:bottom-4 right-4 z-40 sm:mb-0 mb-16">
                         <AnimatePresence>
                        {showNotification && !isOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                className="relative"
                            >
                                <div className="absolute bottom-full right-0 mb-2 w-max max-w-xs rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm shadow-lg flex items-center gap-2">
                                <span>{suggestionText}</span>
                                <button onClick={(e) => {e.stopPropagation(); setShowNotification(false);}} className="p-1 rounded-full hover:bg-primary-foreground/20">
                                        <X className="h-3 w-3"/>
                                </button>
                                </div>
                            </motion.div>
                        )}
                        </AnimatePresence>
                         <Button
                            size="lg"
                            className="relative rounded-full h-14 w-auto shadow-2xl pl-5 pr-6"
                            onClick={handleOpenTutor}
                        >
                            {showNotificationDot && !isOpen && (
                                <span className="absolute top-1 right-1 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-background animate-pulse" />
                            )}
                            <Bot className="h-6 w-6 mr-2" />
                            AI Tutor
                        </Button>
                    </div>
                </DialogTrigger>
                <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0 gap-0">
                    <div className="flex-1 flex overflow-hidden">
                        <div className={cn(
                            "w-full md:w-1/3 border-r flex flex-col transition-all duration-300",
                            "md:static absolute top-0 bottom-0 z-10 bg-background",
                            isHistoryOpen ? "left-0" : "-left-full"
                        )}>
                            <div className="p-2 border-b flex justify-between items-center">
                                <Button className="w-full" variant="outline" onClick={startNewChat}>
                                    <MessageSquarePlus className="mr-2 h-4 w-4" />
                                    New Chat
                                </Button>
                                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsHistoryOpen(false)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                            <ScrollArea className="flex-1">
                                <div className="space-y-1 p-2">
                                {conversations.slice().reverse().map(convo => (
                                    <div key={convo.id} className="flex items-center group">
                                        <Button 
                                            variant={activeConversationId === convo.id ? 'secondary' : 'ghost'}
                                            className="w-full justify-start text-left flex-1 h-auto py-2"
                                            onClick={() => switchConversation(convo.id)}
                                        >
                                            <p className="truncate">{convo.title}</p>
                                        </Button>
                                         <AlertDialog>
                                             <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive">
                                                    <Trash2 className="h-4 w-4"/>
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                <AlertDialogTitleComponent>Are you sure?</AlertDialogTitleComponent>
                                                <AlertDialogDescriptionComponent>
                                                    This will permanently delete this chat history. This action cannot be undone.
                                                </AlertDialogDescriptionComponent>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => deleteConversation(convo.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                ))}
                                {conversations.length === 0 && (
                                    <p className="text-sm text-center text-muted-foreground py-4">No chat history.</p>
                                )}
                                </div>
                            </ScrollArea>
                        </div>
                        <div className="w-full md:w-2/3 flex flex-col">
                            <DialogHeader className="p-4 border-b flex-row items-center justify-between">
                                <div className='flex items-center gap-2'>
                                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsHistoryOpen(true)}>
                                    <PanelLeft className="h-4 w-4" />
                                </Button>
                                <DialogTitle className="flex items-center gap-2 font-headline">
                                    <Bot className="text-primary"/>
                                    AI Tutor
                                </DialogTitle>
                                </div>
                                <DialogClose asChild>
                                    <Button variant="ghost" size="icon">
                                        <X className="h-4 w-4" />
                                    </Button>
                                </DialogClose>
                            </DialogHeader>

                           {activeConversation ? (
                             <div className="flex-1 flex flex-col relative overflow-hidden">
                                <div className="flex-1 relative">
                                    <ScrollArea className="absolute inset-0" onScroll={handleScroll} ref={scrollAreaRef}>
                                        <div className="space-y-4 p-4">
                                            {activeConversation.messages.length === 0 && (
                                                <div className="text-center text-muted-foreground text-sm py-8">
                                                    Ask me anything about your courses!
                                                </div>
                                            )}
                                            {activeConversation.messages.map((message, index) => (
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
                           ) : (
                             <div className="flex-1 flex items-center justify-center text-muted-foreground">
                                <p>Select a chat or start a new one.</p>
                             </div>
                           )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
