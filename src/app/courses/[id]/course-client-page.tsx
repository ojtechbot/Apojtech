
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Clock, User, Check, FileText, Video, File, ListVideo, Bot, Lock } from "lucide-react";
import { CourseContent } from "./course-content";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { CourseHelper } from "./course-helper";
import { Skeleton } from "@/components/ui/skeleton";
import type { Course, Lesson } from "@/lib/types";
import { CourseImageFallback } from "@/components/course-image-fallback";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";

function LessonContentDisplay({ lesson }: { lesson: Lesson | null }) {
    if (!lesson) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>
        );
    }
    
    const AudioPlayer = ({ src }: { src: string }) => (
        <div className="my-4">
            <audio controls src={src} className="w-full">
                Your browser does not support the audio element.
            </audio>
        </div>
    );

    switch(lesson.type) {
        case 'text':
            return (
                <div>
                    {lesson.audioUrl && <AudioPlayer src={lesson.audioUrl} />}
                    <CourseContent content={lesson.content} />
                </div>
            );
        case 'video':
            return (
                <div className="aspect-video">
                    <iframe 
                        className="w-full h-full rounded-lg"
                        src={lesson.content}
                        title="Course Video"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen>
                    </iframe>
                </div>
            );
        case 'pdf':
            return (
                 <div className="h-[80vh]">
                     <iframe 
                        src={lesson.content}
                        className="w-full h-full rounded-lg border"
                        title="PDF Lesson">
                    </iframe>
                 </div>
            )
        default:
            return <p>Unsupported lesson format.</p>
    }
}


export function CourseClientPage({ course }: { course: Course }) {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const [isCourseHelperOpen, setIsCourseHelperOpen] = useState(false);
  
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (course.lessons && course.lessons.length > 0) {
        setSelectedLesson(course.lessons[0]);
    }
  }, [course.lessons]);

  const handleMarkComplete = () => {
    setIsCompleted(true);
    toast({
        title: "Course Completed!",
        description: "Congratulations! You're being redirected to your certificate."
    })
    router.push(`/courses/${id}/certificate`);
  };

  const getLessonIcon = (type: string) => {
    switch(type) {
        case 'text': return <FileText className="h-4 w-4" />;
        case 'video': return <Video className="h-4 w-4" />;
        case 'pdf': return <File className="h-4 w-4" />;
        default: return <FileText className="h-4 w-4" />;
    }
  }

  if (authLoading) {
      return (
          <div className="grid gap-8 md:grid-cols-3 lg:grid-cols-4">
              <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-8">
                  <Skeleton className="h-10 w-1/2" />
                  <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
              </div>
              <div className="md:col-span-1 lg:col-span-1 flex flex-col gap-8">
                  <Card><CardContent className="p-6"><Skeleton className="h-32 w-full" /></CardContent></Card>
                  <Card><CardContent className="p-6"><Skeleton className="h-48 w-full" /></CardContent></Card>
              </div>
          </div>
      )
  }

  if (!user) {
      return (
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
              <Lock className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold">Access Denied</h3>
              <p className="text-muted-foreground mt-2">Please sign in to access this course.</p>
              <Button asChild className="mt-4">
                  <Link href="/auth">Sign In</Link>
              </Button>
          </Card>
      )
  }

  return (
    <>
    <div className="grid gap-8 md:grid-cols-3 lg:grid-cols-4">
      <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
                <p className="text-sm text-primary font-medium mb-1">{course.category}</p>
                <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
                    {course.title}
                </h1>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
                 <Button onClick={() => setIsCourseHelperOpen(true)} variant="outline" className="w-full sm:w-auto">
                    <Bot className="mr-2 h-4 w-4" />
                    Ask Course Helper
                </Button>
                <Button 
                onClick={handleMarkComplete} 
                disabled={isCompleted} 
                className="w-full sm:w-auto"
                >
                {isCompleted ? (
                    <>
                    <Check className="mr-2 h-4 w-4" />
                    Completed
                    </>
                ) : (
                    "Mark as Complete"
                )}
                </Button>
            </div>
        </div>


        <Card>
          <CardHeader>
            <CardTitle className="font-headline">{selectedLesson?.title || <Skeleton className="h-7 w-3/5" />}</CardTitle>
          </CardHeader>
          <CardContent>
            <LessonContentDisplay lesson={selectedLesson} />
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-1 lg:col-span-1 flex flex-col gap-8">
        <Card>
          <CardHeader>
             <CardTitle className="font-headline text-lg flex items-center gap-2">
              <ListVideo className="h-5 w-5" />
              Course Lessons
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
                {course.lessons?.map(lesson => (
                    <button key={lesson.id} onClick={() => setSelectedLesson(lesson)} className={cn("flex items-center gap-3 text-left p-3 rounded-md text-sm transition-colors", selectedLesson?.id === lesson.id ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted')}>
                       {getLessonIcon(lesson.type)}
                       <span className="flex-1">{lesson.title}</span>
                    </button>
                ))}
                 {!course.lessons || course.lessons.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No lessons yet.</p>
                )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-0 overflow-hidden relative aspect-[16/9]">
            {course.image ? (
              <Image
                src={course.image}
                alt={course.title}
                fill
                className="object-cover"
              />
              ) : (
              <CourseImageFallback title={course.title}/>
              )
            }
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 text-sm">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-muted-foreground">Instructor</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={course.instructorAvatar} />
                      <AvatarFallback>
                        {course.instructor.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="font-semibold text-foreground">
                      {course.instructor}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-muted-foreground">Duration</p>
                  <p className="font-semibold text-foreground">
                    {course.duration}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    <CourseHelper course={course} isOpen={isCourseHelperOpen} onOpenChange={setIsCourseHelperOpen} />
    </>
  );
}
