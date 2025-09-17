
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, BookOpen, Search, Loader } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import type { Course } from "@/lib/types";
import { CourseImageFallback } from "@/components/course-image-fallback";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    async function getCourses() {
      try {
        const coursesQuery = query(collection(db, "courses"), orderBy("createdAt", "desc"));
        const coursesSnapshot = await getDocs(coursesQuery);
        const coursesData = coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Course);
        setCourses(coursesData);
        setFilteredCourses(coursesData);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setIsLoading(false);
      }
    }
    getCourses();
  }, []);

  useEffect(() => {
    const results = courses.filter(course =>
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCourses(results);
  }, [searchTerm, courses]);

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

       <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search for courses by title or description..." 
            className="pl-10 h-12" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCourses.map((course) => (
            <Card key={course.id} className="flex flex-col overflow-hidden group">
                <div className="relative aspect-[16/9]">
                {course.image ? (
                  <Image
                      src={course.image}
                      alt={course.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <CourseImageFallback title={course.title} />
                )}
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
      ) : (
         <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold">No courses found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your search term or check back later.</p>
        </Card>
      )}
    </div>
  );
}
