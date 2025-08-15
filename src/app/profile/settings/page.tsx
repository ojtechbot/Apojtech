
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader, User, CalendarIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/use-notifications";


const profileSchema = z.object({
  fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
  email: z.string().email().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  phone: z.string().optional(),
  dob: z.date().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfileSettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { addNotification } = useNotifications();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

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
    if (user) {
      const fetchProfile = async () => {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          reset({
            ...data,
            dob: data.dob ? data.dob.toDate() : undefined,
          });
          setAvatarPreview(data.photoURL);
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
    }
  }, [user, reset]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: ProfileFormValues) => {
    if (!user) return;
    setIsSaving(true);
    
    // Placeholder for avatar upload logic
    if (avatarFile) {
        // In a real app, you would upload the file to Firebase Storage
        // and get a download URL to save in Firestore.
        // For now, we'll just show a toast.
        toast({ title: "Avatar upload placeholder", description: "In a real app, this would upload the new avatar." });
    }

    try {
      const profileData = {
        ...data,
        // The photoURL would come from the storage upload result
        photoURL: avatarPreview,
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
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const getFallback = (name: string) => name ? name.charAt(0).toUpperCase() : <User />;

  if (isLoading) {
    return <div className="flex justify-center items-center h-96"><Loader className="animate-spin" /></div>;
  }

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
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                     <div className="flex items-center gap-6">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={avatarPreview || user?.photoURL || undefined} />
                            <AvatarFallback className="text-3xl">
                                {getFallback(control._getWatch("fullName"))}
                            </AvatarFallback>
                        </Avatar>
                        <div className="space-y-2">
                             <Label htmlFor="avatar-upload">Profile Picture</Label>
                             <Input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarChange} className="max-w-sm"/>
                             <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB.</p>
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
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            initialFocus
                                            captionLayout="dropdown-buttons"
                                            fromYear={1950}
                                            toYear={new Date().getFullYear()}
                                        />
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
  );
}
