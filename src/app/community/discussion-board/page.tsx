
"use client";

import { useState, useEffect } from "react";
import { db, auth } from "@/lib/firebase";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Timestamp } from "firebase/firestore";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader, Send, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNotifications } from "@/hooks/use-notifications";
import { useUnreadDiscussions } from "@/hooks/use-unread-discussions";

interface Post {
    id: string;
    title: string;
    content: string;
    authorName: string;
    authorId: string;
    authorAvatar: string;
    createdAt: Timestamp;
    replyCount: number;
}


export default function DiscussionBoardPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const { addNotification } = useNotifications();
    const { setAllPosts, unreadCount } = useUnreadDiscussions();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => {
        const q = query(collection(db, "discussions"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const postsData: Post[] = [];
            querySnapshot.forEach((doc) => {
                postsData.push({ id: doc.id, ...doc.data() } as Post);
            });
            setPosts(postsData);
            setAllPosts(postsData.map(p => p.id));
            setIsFetching(false);
        });

        return () => unsubscribe();
    }, [setAllPosts]);

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            toast({ variant: "destructive", title: "You must be logged in to post." });
            return;
        }
        if (!title.trim() || !content.trim()) {
            toast({ variant: "destructive", title: "Please fill out both title and content." });
            return;
        }

        setIsLoading(true);
        try {
            const newPostRef = await addDoc(collection(db, "discussions"), {
                title,
                content,
                authorName: user.displayName || user.email,
                authorId: user.uid,
                authorEmail: user.email,
                authorAvatar: user.photoURL || "",
                createdAt: serverTimestamp(),
                replyCount: 0,
            });
            setTitle("");
            setContent("");
            toast({ title: "Post created successfully!" });
            
            // Send a global notification for a new post
            addNotification({
                title: "New Discussion Started!",
                description: `"${title}" by ${user.displayName || user.email}`,
                path: `/community/discussion-board/${newPostRef.id}`
            });

        } catch (error) {
            toast({ variant: "destructive", title: "Error creating post." });
        } finally {
            setIsLoading(false);
        }
    };
    
    const getFallback = (name: string) => name ? name.charAt(0).toUpperCase() : 'U';

    return (
        <div className="flex flex-col gap-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">Discussion Board</h1>
                <p className="text-muted-foreground">Ask questions, share ideas, and connect with peers.</p>
            </div>
            
            <div className="grid lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-2xl font-bold font-headline">Threads ({posts.length})</h2>
                    {isFetching ? (
                        <div className="flex justify-center items-center h-40"><Loader className="animate-spin" /></div>
                    ) : posts.length === 0 ? (
                         <Card className="flex flex-col items-center justify-center p-8 text-center border-dashed">
                             <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-semibold">No discussions yet</h3>
                            <p className="text-muted-foreground mt-2">Be the first one to start a conversation!</p>
                        </Card>
                    ) : (
                        posts.map(post => (
                            <Card key={post.id}>
                                <CardHeader>
                                    <Link href={`/community/discussion-board/${post.id}`} className="hover:underline">
                                        <CardTitle>{post.title}</CardTitle>
                                    </Link>
                                    <CardDescription className="flex items-center gap-2 pt-2 text-xs">
                                        <Avatar className="h-5 w-5">
                                            <AvatarImage src={post.authorAvatar} />
                                            <AvatarFallback>{getFallback(post.authorName)}</AvatarFallback>
                                        </Avatar>
                                        <span>{post.authorName}</span>
                                        <span>•</span>
                                        <span>{post.createdAt?.toDate().toLocaleDateString()}</span>
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground line-clamp-2">{post.content}</p>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                <Card className="lg:sticky top-8">
                    <CardHeader>
                        <CardTitle>Create a New Post</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreatePost} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Title</Label>
                                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter a descriptive title" disabled={!user}/>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="content">Content</Label>
                                <Textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Share your thoughts..." className="min-h-[150px]" disabled={!user}/>
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading || !user}>
                                {isLoading ? <Loader className="animate-spin" /> : <><Send className="mr-2 h-4 w-4" /> Post Thread</>}
                            </Button>
                             {!user && <p className="text-xs text-center text-muted-foreground pt-2">You must be signed in to create a post.</p>}
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
