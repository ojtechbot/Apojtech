import { getCourseById } from "@/lib/data";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Clock, User } from "lucide-react";
import { CourseContent } from "./course-content";
import { SyllabusSummarizer } from "./syllabus-summarizer";

export default function CourseDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const course = getCourseById(params.id);

  if (!course) {
    notFound();
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2 flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            {course.title}
          </h1>
          <p className="text-muted-foreground mt-2">{course.description}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Syllabus</CardTitle>
          </CardHeader>
          <CardContent>
            <SyllabusSummarizer content={course.syllabus} />
            <CourseContent content={course.syllabus} />
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-1 flex flex-col gap-8">
        <Card>
          <CardHeader className="p-0 overflow-hidden">
            <Image
              src={course.image}
              alt={course.title}
              width={400}
              height={225}
              className="w-full h-auto object-cover"
              data-ai-hint="education technology"
            />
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

        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {course.schedule.map((item, index) => (
                <li key={index} className="flex flex-col">
                  <span className="font-semibold text-foreground">
                    {item.day}s at {item.time}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {item.topic}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
