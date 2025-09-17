
"use client";

import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import { db, auth } from "@/lib/firebase";
import { doc, getDoc, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Timestamp, writeBatch } from "firebase/firestore";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader, Send, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useUnreadDiscussions } from "@/hooks/use-unread-discussions";
import { useNotifications } from "@/hooks/use-notifications";

interface Post {
    id: string;
    title: string;
    content: string;
    authorName: string;
    authorId: string;
    authorEmail: string; // Add authorEmail
    authorAvatar: string;
    createdAt: Timestamp;
}

interface Reply {
    id: string;
    content: string;
    authorName: string;
    authorId: string;
    authorAvatar: string;
    createdAt: Timestamp;
}

export default function DiscussionPostPage() {
    const params = useParams();
    const id = params.id as string;
    const { user } = useAuth();
    const { toast } = useToast();
    const { markAsRead } = useUnreadDiscussions();
    const { addNotification } = useNotifications();

    const [post, setPost] = useState<Post | null>(null);
    const [replies, setReplies] = useState<Reply[]>([]);
    const [replyContent, setReplyContent] = useState("");
    const [isLoadingPost, setIsLoadingPost] = useState(true);
    const [isSubmittingReply, setIsSubmittingReply] = useState(false);

    useEffect(() => {
        if (!id) return;

        // Mark this post as read as soon as we have the ID
        markAsRead(id);

        const postRef = doc(db, "discussions", id);

        const getPost = async () => {
            const docSnap = await getDoc(postRef);
            if (docSnap.exists()) {
                setPost({ id: docSnap.id, ...docSnap.data() } as Post);
            } else {
                notFound();
            }
            setIsLoadingPost(false);
        };

        getPost();

        const repliesQuery = query(collection(postRef, "replies"), orderBy("createdAt", "asc"));
        const unsubscribe = onSnapshot(repliesQuery, (querySnapshot) => {
            const repliesData: Reply[] = [];
            querySnapshot.forEach((doc) => {
                repliesData.push({ id: doc.id, ...doc.data() } as Reply);
            });
            setReplies(repliesData);
        });

        return () => unsubscribe();
    }, [id, markAsRead]);

    const handleReplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !post) {
            toast({ variant: "destructive", title: "You must be logged in to reply." });
            return;
        }
        if (!replyContent.trim()) {
            toast({ variant: "destructive", title: "Reply cannot be empty." });
            return;
        }

        setIsSubmittingReply(true);
        try {
            const postRef = doc(db, "discussions", id);
            const replyRef = collection(postRef, "replies");

            const batch = writeBatch(db);

            batch.set(doc(replyRef), {
                content: replyContent,
                authorName: user.displayName || user.email,
                authorId: user.uid,
                authorAvatar: user.photoURL || "",
                createdAt: serverTimestamp(),
            });

            const postSnap = await getDoc(postRef);
            const currentReplyCount = postSnap.data()?.replyCount || 0;
            batch.update(postRef, { replyCount: currentReplyCount + 1 });

            await batch.commit();

            // Send notification to the original post author
            if (post.authorId !== user.uid) {
              addNotification({
                  title: "New Reply to your Post",
                  description: `"${user.displayName || user.email}" replied to your post: "${post.title}"`,
                  path: `/community/discussion-board/${id}`,
                  recipientEmail: post.authorEmail,
              });
            }

            setReplyContent("");
        } catch (error) {
            toast({ variant: "destructive", title: "Error submitting reply." });
        } finally {
            setIsSubmittingReply(false);
        }
    };
    
    const getFallback = (name: string) => name ? name.charAt(0).toUpperCase() : 'U';

    if (isLoadingPost) {
        return <div className="flex justify-center items-center h-96"><Loader className="animate-spin" /></div>;
    }
    
    if (!post) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-8">
             <div>
                <Link href="/community/discussion-board" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Discussions
                </Link>
                <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                {post.title}
                </h1>
                <div className="flex items-center gap-2 pt-2 text-sm text-muted-foreground">
                    <Avatar className="h-6 w-6">
                        <AvatarImage src={post.authorAvatar} />
                        <AvatarFallback>{getFallback(post.authorName)}</AvatarFallback>
                    </Avatar>
                    <span>Posted by {post.authorName}</span>
                    <span>•</span>
                    <span>{post.createdAt?.toDate().toLocaleDateString()}</span>
                </div>
            </div>

            <Card>
                <CardContent className="p-6">
                    <div className="prose dark:prose-invert max-w-full">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-6">
                <h2 className="text-2xl font-bold font-headline">{replies.length} Replies</h2>
                 {replies.map(reply => (
                    <Card key={reply.id}>
                        <CardHeader className="flex flex-row items-start gap-4">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={reply.authorAvatar} />
                                <AvatarFallback>{getFallback(reply.authorName)}</AvatarFallback>
                            </Avatar>
                             <div>
                                <p className="font-semibold">{reply.authorName}</p>
                                <p className="text-xs text-muted-foreground">{reply.createdAt?.toDate().toLocaleString()}</p>
                             </div>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm dark:prose-invert max-w-full">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{reply.content}</ReactMarkdown>
                            </div>
                        </CardContent>
                    </Card>
                 ))}
                 {replies.length === 0 && (
                     <p className="text-muted-foreground text-center py-8">Be the first to reply!</p>
                 )}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Reply</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleReplySubmit} className="space-y-4">
                        <div className="space-y-2">
                             <Label htmlFor="reply-content" className="sr-only">Reply Content</Label>
                             <Textarea id="reply-content" value={replyContent} onChange={e => setReplyContent(e.target.value)} placeholder="Write your reply here..." className="min-h-[150px]" disabled={!user}/>
                        </div>
                        <Button type="submit" className="w-full sm:w-auto" disabled={isSubmittingReply || !user}>
                            {isSubmittingReply ? <Loader className="animate-spin" /> : <><Send className="mr-2 h-4 w-4" /> Post Reply</>}
                        </Button>
                        {!user && <p className="text-xs text-muted-foreground pt-2">You must be signed in to reply.</p>}
                    </form>
                </CardContent>
            </Card>

        </div>
    );
}
