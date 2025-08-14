import Link from "next/link";
import Image from "next/image";
import { courses } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function CoursesPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Courses
        </h1>
        <p className="text-muted-foreground">
          Browse our catalog of expert-led courses.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-col overflow-hidden group">
            <div className="relative">
              <Image
                src={course.image}
                alt={course.title}
                width={400}
                height={225}
                className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint="online learning"
              />
            </div>
            <CardHeader>
              <CardTitle className="font-headline text-lg h-14">{course.title}</CardTitle>
              <CardDescription className="h-20 overflow-hidden text-ellipsis">{course.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
               <div className="text-sm text-muted-foreground flex items-center justify-between">
                <span>{course.category}</span>
                <span>{course.duration}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Link href={`/courses/${course.id}`} passHref className="w-full">
                <Button className="w-full">
                  <span>View Course</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
