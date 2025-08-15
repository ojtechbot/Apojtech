
"use client";

import { useState, useEffect } from "react";
import { useParams, notFound, useRouter } from "next/navigation";
import Link from "next/link";
import { getCourseById, courses as allCourses, Course, courses } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import dynamic from "next/dynamic";

const LessonDnd = dynamic(() => import('./lesson-dnd').then(mod => mod.LessonDnd), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-40"><Loader className="animate-spin" /></div>
});

export async function generateStaticParams() {
  return courses.map((course) => ({
    id: course.id,
  }));
}

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { toast } = useToast();

  const [course, setCourse] = useState<Course | undefined>(undefined);
  const [lessons, setLessons] = useState<Course['lessons']>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const courseData = getCourseById(id);
    if (courseData) {
      setCourse(courseData);
      setLessons(courseData.lessons);
    }
    // Removed notFound() call from here as it's not meant for client-side effects
  }, [id]);
  
  if (!course) {
     return <div className="flex justify-center items-center h-96"><Loader className="animate-spin" /></div>;
  }
  
  const handleSaveChanges = () => {
    setIsSaving(true);
    const courseIndex = allCourses.findIndex(c => c.id === id);
    if(courseIndex !== -1) {
        allCourses[courseIndex].lessons = lessons;
    }
    
    setTimeout(() => {
        toast({
            title: "Course Updated",
            description: "Lesson order has been saved successfully.",
        });
        setIsSaving(false);
        router.push("/admin/courses");
    }, 1000);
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
