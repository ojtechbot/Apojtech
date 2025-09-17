
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { db, app } from "@/lib/firebase";
import { getStorage, ref, uploadString, getDownloadURL } from "firebase/storage";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader, User, CalendarIcon, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/use-notifications";
import { generateAvatarAction } from "./actions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";


const profileSchema = z.object({
  fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
  email: z.string().email().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  phone: z.string().optional(),
  dob: z.date().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

// Initialize Firebase Storage
const storage = getStorage(app);

function ProfileSkeleton() {
    return (
        <div className="flex flex-col gap-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                    Profile Settings
                </h1>
                <p className="text-muted-foreground">
                    Manage your account and personal information.
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Your Profile</CardTitle>
                    <CardDescription>Update your personal details here.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <div className="flex items-center gap-6">
                        <Skeleton className="h-24 w-24 rounded-full" />
                        <div className="space-y-2">
                           <Skeleton className="h-5 w-32" />
                           <Skeleton className="h-10 w-64" />
                           <Skeleton className="h-4 w-48" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2"><Label>Full Name</Label><Skeleton className="h-10 w-full" /></div>
                        <div className="space-y-2"><Label>Email</Label><Skeleton className="h-10 w-full" /></div>
                        <div className="space-y-2"><Label>Country</Label><Skeleton className="h-10 w-full" /></div>
                        <div className="space-y-2"><Label>State/Province</Label><Skeleton className="h-10 w-full" /></div>
                        <div className="space-y-2"><Label>Phone Number</Label><Skeleton className="h-10 w-full" /></div>
                        <div className="space-y-2"><Label>Date of Birth</Label><Skeleton className="h-10 w-full" /></div>
                    </div>
                     <div className="flex justify-end">
                        <Skeleton className="h-10 w-32" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function ProfileSettingsPage() {
  const { user, refreshUser, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const { addNotification } = useNotifications();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  // AI Generator State
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [generatorPrompt, setGeneratorPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAvatar, setGeneratedAvatar] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: "",
      email: "",
      country: "",
      state: "",
      phone: "",
    },
  });
  
   useEffect(() => {
    // This hook ensures that client-side-only logic runs after the component mounts.
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        setIsLoading(true);
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          reset({
            ...data,
            dob: data.dob ? data.dob.toDate() : undefined,
          });
          setAvatarPreview(data.photoURL || user.photoURL);
        } else {
          // If no profile, use auth data as baseline
          reset({
            fullName: user.displayName || "",
            email: user.email || "",
          });
          setAvatarPreview(user.photoURL);
        }
        setIsLoading(false);
      };
      fetchProfile();
    } else if (!authLoading) {
      // No user, not loading, so we can stop the loading indicator
      setIsLoading(false);
    }
  }, [user, reset, authLoading]);
  
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateAndSet = async () => {
    if (!generatorPrompt.trim()) {
      toast({ variant: "destructive", title: "Prompt is empty", description: "Please describe the avatar you want to generate." });
      return;
    }
    setIsGenerating(true);
    setGeneratedAvatar(null);
    const result = await generateAvatarAction({ description: generatorPrompt });
    if (result.error || !result.result) {
      toast({ variant: "destructive", title: "Generation Failed", description: result.error });
    } else {
      setGeneratedAvatar(result.result.avatarDataUri);
    }
    setIsGenerating(false);
  }

  const setGeneratedAsPreview = () => {
      if(generatedAvatar) {
          setAvatarPreview(generatedAvatar);
          setGeneratedAvatar(null);
          setGeneratorPrompt("");
          setIsGeneratorOpen(false);
      }
  }


  const uploadAvatar = async (dataUri: string): Promise<string | null> => {
    if (!user) return null;
    const storageRef = ref(storage, `avatars/${user.uid}/profile.png`);
    try {
        // Correctly handle the data URI by splitting it
        const base64Data = dataUri.split(',')[1];
        const snapshot = await uploadString(storageRef, base64Data, 'base64', { contentType: 'image/png' });
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
    } catch (error) {
        console.error("Avatar upload error:", error);
        toast({ variant: "destructive", title: "Avatar Upload Failed", description: "Could not upload your new profile picture." });
        return null;
    }
  }

  const onSubmit = async (data: ProfileFormValues) => {
    if (!user) return;
    setIsSaving(true);
    
    let finalAvatarUrl = user.photoURL;

    // Check if the avatar preview has changed from the original user photoURL
    if (avatarPreview && avatarPreview !== user.photoURL) {
      const uploadedUrl = await uploadAvatar(avatarPreview);
      if(uploadedUrl) {
        finalAvatarUrl = uploadedUrl;
      }
    }

    try {
      // Update Firebase Auth profile
      await updateProfile(user, {
        displayName: data.fullName,
        photoURL: finalAvatarUrl,
      });

      // Update Firestore profile
      const profileData = {
        ...data,
        photoURL: finalAvatarUrl,
        email: user.email, // ensure email is saved
      };
      await setDoc(doc(db, "users", user.uid), profileData, { merge: true });

      toast({
        title: "Profile Updated",
        description: "Your profile has been saved successfully.",
      });
      addNotification({
        title: "Profile Updated",
        description: "Your account details have been changed.",
        path: "/profile/settings"
      });
      refreshUser(); // This function will re-fetch the user object to reflect changes app-wide
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const getFallback = (name?: string) => name ? name.charAt(0).toUpperCase() : <User />;

  if (!isClient || authLoading || isLoading) {
    return <ProfileSkeleton />;
  }
  
  if (!user) {
      return (
          <div>
              <h1 className="text-2xl font-bold">Access Denied</h1>
              <p className="text-muted-foreground">Please sign in to view your profile settings.</p>
          </div>
      )
  }

  return (
    <>
    <div className="flex flex-col gap-8">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            Profile Settings
            </h1>
            <p className="text-muted-foreground">
            Manage your account and personal information.
            </p>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Your Profile</CardTitle>
                <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                     <div className="flex items-center gap-6">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={avatarPreview || undefined} />
                            <AvatarFallback className="text-3xl">
                                {getFallback(control._getWatch("fullName") || user?.displayName || user?.email || "")}
                            </AvatarFallback>
                        </Avatar>
                        <div className="space-y-2">
                             <Label htmlFor="avatar-upload">Change Avatar</Label>
                             <div className="flex flex-col sm:flex-row gap-2">
                                <Input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarFileChange} className="max-w-xs"/>
                                <Button type="button" variant="outline" onClick={() => setIsGeneratorOpen(true)}>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Generate with AI
                                </Button>
                             </div>
                             <p className="text-xs text-muted-foreground">Upload a new picture or generate one with AI.</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input id="fullName" {...register("fullName")} />
                            {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={user?.email || ""} disabled />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="country">Country</Label>
                            <Input id="country" {...register("country")} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="state">State/Province</Label>
                            <Input id="state" {...register("state")} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" {...register("phone")} />
                        </div>
                        <div className="space-y-2">
                             <Label htmlFor="dob">Date of Birth</Label>
                            <Controller
                                name="dob"
                                control={control}
                                render={({ field }) => (
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                        {isClient && <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            initialFocus
                                            captionLayout="dropdown-buttons"
                                            fromYear={1950}
                                            toYear={new Date().getFullYear()}
                                        />}
                                        </PopoverContent>
                                    </Popover>
                                )}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit" disabled={isSaving}>
                            {isSaving && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    </div>

    {/* AI Avatar Generator Dialog */}
    <Dialog open={isGeneratorOpen} onOpenChange={setIsGeneratorOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Generate Avatar with AI</DialogTitle>
                <DialogDescription>
                    Describe the avatar you want to create. Be creative!
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="prompt">Your Prompt</Label>
                    <Input id="prompt" value={generatorPrompt} onChange={e => setGeneratorPrompt(e.target.value)} placeholder="e.g., A minimalist phoenix logo, vibrant colors" />
                </div>
                {isGenerating && (
                    <div className="flex justify-center items-center h-48 bg-muted rounded-md">
                        <Loader className="animate-spin h-8 w-8 text-primary" />
                    </div>
                )}
                {generatedAvatar && (
                     <div className="flex flex-col items-center gap-4">
                        <Avatar className="h-48 w-48 border-4 border-primary">
                            <AvatarImage src={generatedAvatar} />
                            <AvatarFallback>AI</AvatarFallback>
                        </Avatar>
                        <Button onClick={setGeneratedAsPreview}>Use this Image</Button>
                    </div>
                )}
            </div>
            <DialogFooter>
                <Button variant="ghost" onClick={() => setIsGeneratorOpen(false)}>Cancel</Button>
                <Button onClick={handleGenerateAndSet} disabled={isGenerating}>
                    {isGenerating ? 'Generating...' : 'Generate'}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}
