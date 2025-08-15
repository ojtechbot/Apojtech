

"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, PlusCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link";
import { courses } from "@/lib/data";
import Image from "next/image";

export default function AdminCoursesPage() {

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            Courses
            </h1>
            <p className="text-muted-foreground">
            Manage the courses available on the platform.
            </p>
        </div>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Course
        </Button>
      </div>

      <Card>
          <CardHeader>
            <CardTitle>Course Catalog</CardTitle>
            <CardDescription>A list of all courses in the system.</CardDescription>
          </CardHeader>
          <CardContent>
             {courses.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="hidden w-[100px] sm:table-cell">
                        <span className="sr-only">Image</span>
                    </TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="hidden md:table-cell">
                        Instructor
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                        Duration
                    </TableHead>
                    <TableHead>
                        <span className="sr-only">Actions</span>
                    </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {courses.map((course) => (
                    <TableRow key={course.id}>
                        <TableCell className="hidden sm:table-cell">
                            <Image
                                alt={course.title}
                                className="aspect-square rounded-md object-cover"
                                height="64"
                                src={course.image}
                                width="64"
                            />
                        </TableCell>
                        <TableCell className="font-medium">{course.title}</TableCell>
                        <TableCell>
                        <Badge variant="outline">{course.category}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                        {course.instructor}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                        {course.duration}
                        </TableCell>
                        <TableCell>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <Link href={`/admin/courses/edit/${course.id}`} passHref>
                                    <DropdownMenuItem>Edit</DropdownMenuItem>
                                </Link>
                                <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
             ) : (
                <div className="text-center text-muted-foreground py-12">
                    No courses have been created yet.
                </div>
             )}
          </CardContent>
        </Card>
    </div>
  );
}
