
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import dynamic from "next/dynamic";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import type { Course, Lesson } from "@/lib/types";
import { generateAudioAction } from "../../actions";

// Dynamically import the client-side only drag-and-drop component
const LessonDnd = dynamic(() => import('./lesson-dnd').then(mod => mod.LessonDnd), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-40"><Loader className="animate-spin" /></div>
});

interface EditCourseFormProps {
    course: Course;
}

export function EditCourseForm({ course }: EditCourseFormProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [lessons, setLessons] = useState<Lesson[]>(course.lessons || []);
  const [isSaving, setIsSaving] = useState(false);
  const [generatingAudioFor, setGeneratingAudioFor] = useState<string | null>(null);


  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
        const courseRef = doc(db, "courses", course.id);
        await updateDoc(courseRef, {
            lessons: lessons
        });
        toast({
            title: "Course Updated",
            description: "Lesson order and details have been saved successfully.",
        });
        router.push("/admin/courses");
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not save course changes."});
        console.error("Error updating course: ", error);
    } finally {
        setIsSaving(false);
    }
  };

  const handleGenerateAudio = async (lessonId: string) => {
    const lesson = lessons.find(l => l.id === lessonId);
    if (!lesson || lesson.type !== 'text' || !lesson.content) {
        toast({ variant: "destructive", title: "Cannot generate audio", description: "Audio can only be generated for text-based lessons with content." });
        return;
    }

    setGeneratingAudioFor(lessonId);
    try {
        const result = await generateAudioAction({ text: lesson.content });
        if (result.error || !result.audioUrl) {
            throw new Error(result.error || "Audio URL was not returned.");
        }
        
        // Update the specific lesson with the new audio URL
        setLessons(prevLessons => 
            prevLessons.map(l => 
                l.id === lessonId ? { ...l, audioUrl: result.audioUrl } : l
            )
        );

        toast({ title: "Audio Generated!", description: `Audio for "${lesson.title}" is ready. Save changes to apply.` });
    } catch (error) {
        toast({ variant: "destructive", title: "Audio Generation Failed", description: "Could not generate audio for the lesson." });
        console.error("Audio generation error:", error);
    } finally {
        setGeneratingAudioFor(null);
    }
  };
  
  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href="/admin/courses" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Courses
        </Link>
        <div className="flex items-center justify-between">
            <div>
                 <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                    Edit Course
                </h1>
                <p className="text-muted-foreground">
                    Organize lessons for &quot;{course.title}&quot;
                </p>
            </div>
            <Button onClick={handleSaveChanges} disabled={isSaving}>
                {isSaving ? <Loader className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4"/>}
                Save Changes
            </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Lesson Builder</CardTitle>
            <CardDescription>Drag and drop lessons to reorder them. You can also generate audio for text lessons.</CardDescription>
        </CardHeader>
        <CardContent>
            <LessonDnd 
                lessons={lessons} 
                onLessonsChange={setLessons}
                onGenerateAudio={handleGenerateAudio}
                generatingAudioFor={generatingAudioFor}
            />
        </CardContent>
      </Card>
    </div>
  );
}
