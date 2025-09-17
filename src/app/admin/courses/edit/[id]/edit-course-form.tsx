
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

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
        const courseRef = doc(db, "courses", course.id);
        await updateDoc(courseRef, {
            lessons: lessons
        });
        toast({
            title: "Course Updated",
            description: "Lesson order has been saved successfully.",
        });
        router.push("/admin/courses");
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not save lesson order."});
        console.error("Error updating course: ", error);
    } finally {
        setIsSaving(false);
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
            <CardDescription>Drag and drop lessons to reorder them.</CardDescription>
        </CardHeader>
        <CardContent>
            <LessonDnd initialLessons={lessons} onLessonsChange={setLessons} />
        </CardContent>
      </Card>
    </div>
  );
}

    