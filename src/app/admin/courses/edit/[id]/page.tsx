
"use client";

import { useState, useEffect } from "react";
import { useParams, notFound, useRouter } from "next/navigation";
import Link from "next/link";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import { getCourseById, courses as allCourses, Lesson } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, GripVertical, Loader, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { toast } = useToast();

  // Use state to hold the course data to avoid issues with static generation
  const [course, setCourse] = useState(() => getCourseById(id));
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // If the course isn't found initially, or on ID change, re-fetch
    if (!course) {
      setCourse(getCourseById(id));
    }
  }, [id, course]);

  useEffect(() => {
    if (course) {
      setLessons(course.lessons);
    }
  }, [course]);

  if (!isClient) {
    return <div className="flex justify-center items-center h-96"><Loader className="animate-spin" /></div>;
  }
  
  if (!course) {
    notFound();
  }

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(lessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setLessons(items);
  };

  const handleSaveChanges = () => {
    setIsSaving(true);
    // In a real app, this would save to a database.
    // Here, we simulate it by updating the in-memory data.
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
            {isClient ? (
                <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="lessons">
                        {(provided) => (
                            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                {lessons.map((lesson, index) => (
                                    <Draggable key={lesson.id} draggableId={lesson.id} index={index}>
                                        {(provided) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                className="flex items-center gap-2 p-3 rounded-md border bg-card hover:bg-muted"
                                            >
                                                <GripVertical className="h-5 w-5 text-muted-foreground" />
                                                <p className="font-medium flex-1">{lesson.title}</p>
                                                <Badge variant="outline" className="text-xs">{lesson.type}</Badge>
                                            </div>
                                        )}
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>
            ) : (
                <div className="flex justify-center items-center h-40"><Loader className="animate-spin" /></div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
