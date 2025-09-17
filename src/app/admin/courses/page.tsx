
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, PlusCircle, Download, Loader, Trash2, Eye, Sparkles } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from '@/components/ui/label';
import Link from "next/link";
import { createCourseFromContentAction, generateQuizAction } from "./actions";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import { CourseImageFallback } from "@/components/course-image-fallback";
import type { Course, Lesson } from "@/lib/types";
import { Checkbox } from "@/components/ui/checkbox";

const emptyCourse: Omit<Course, 'id' | 'lessons' | 'schedule' | 'createdAt'> = {
  title: "",
  description: "",
  instructor: "Admin",
  instructorAvatar: "",
  duration: "",
  category: "",
  image: "",
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  
  const [importContent, setImportContent] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [newCourseData, setNewCourseData] = useState(emptyCourse);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // For Quiz Generation
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [selectedLessons, setSelectedLessons] = useState<Lesson[]>([]);

  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "courses"), (snapshot) => {
      const coursesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
      setCourses(coursesData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching courses: ", error);
      toast({ variant: "destructive", title: "Error", description: "Could not fetch courses." });
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  const handleImportCourse = async () => {
    if (!importContent.trim()) {
      toast({ variant: "destructive", title: "Content is empty", description: "Please paste content to import." });
      return;
    }
    setIsImporting(true);
    const result = await createCourseFromContentAction({ content: importContent });
    if (result.error || !result.result) {
      toast({ variant: "destructive", title: "Error Importing Course", description: result.error });
    } else {
      const newCourseData = result.result.course;
      const fullCourse: Omit<Course, 'id'> = {
        image: "", // No default image, will use fallback
        instructor: "AI Generated",
        instructorAvatar: "",
        duration: "N/A",
        category: "Imported",
        schedule: [],
        createdAt: serverTimestamp(),
        ...newCourseData,
      };

      await addDoc(collection(db, "courses"), fullCourse);

      toast({ title: "Course Imported Successfully!", description: `"${fullCourse.title}" has been added.` });
      setIsImportModalOpen(false);
      setImportContent("");
    }
    setIsImporting(false);
  };

  const handleCreateCourse = async () => {
    if(!newCourseData.title || !newCourseData.category || !newCourseData.duration) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Please fill in all required fields."});
      return;
    }
    const fullNewCourse: Omit<Course, 'id'> = {
      ...newCourseData,
      lessons: [],
      schedule: [],
      createdAt: serverTimestamp(),
    }
    await addDoc(collection(db, "courses"), fullNewCourse);
    toast({ title: "Course Created!", description: `"${fullNewCourse.title}" has been created.` });
    setIsCreateModalOpen(false);
    setNewCourseData(emptyCourse);
  }
  
  const handleDeleteCourse = async (courseId: string) => {
    await deleteDoc(doc(db, "courses", courseId));
    toast({ title: "Course Deleted", description: "The course has been removed." });
  }

  const handleViewCourse = (course: Course) => {
    setSelectedCourse(course);
    setIsViewModalOpen(true);
  }

  const handleOpenQuizGenerator = (course: Course) => {
    setSelectedCourse(course);
    setSelectedLessons([]);
    setIsQuizModalOpen(true);
  };

  const handleLessonSelection = (lesson: Lesson) => {
    setSelectedLessons(prev => {
        if (prev.find(l => l.id === lesson.id)) {
            return prev.filter(l => l.id !== lesson.id);
        } else {
            return [...prev, lesson];
        }
    })
  };

  const handleGenerateQuiz = async () => {
      if (!selectedCourse || selectedLessons.length === 0) {
          toast({variant: "destructive", title: "No lessons selected", description: "Please select at least one lesson to generate a quiz."});
          return;
      }
      setIsGeneratingQuiz(true);
      
      const content = selectedLessons.map(l => `Lesson: ${l.title}\n${l.content}`).join('\n\n---\n\n');
      const result = await generateQuizAction({ courseTitle: selectedCourse.title, content });

      if (result.error || !result.result) {
          toast({variant: "destructive", title: "Quiz Generation Failed", description: result.error});
      } else {
          const newQuiz = {
              ...result.result.quiz,
              createdAt: serverTimestamp(),
          };
          await addDoc(collection(db, "quizzes"), newQuiz);
          toast({title: "Quiz Generated!", description: `A new quiz for "${selectedCourse.title}" has been created.`});
          setIsQuizModalOpen(false);
      }
      
      setIsGeneratingQuiz(false);
  };


  const CourseTableSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
    </div>
  );

  return (
    <>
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
          <div className="flex gap-2">
            <Button onClick={() => setIsImportModalOpen(true)} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Import Course
            </Button>
            <Button onClick={() => setIsCreateModalOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Course
            </Button>
          </div>
        </div>

        <Card>
            <CardHeader>
              <CardTitle>Course Catalog</CardTitle>
              <CardDescription>A list of all courses in the system from Firestore.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                  <CourseTableSkeleton />
              ) : courses.length > 0 ? (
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
                          Lessons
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
                              {course.image ? (
                                <Image
                                  alt={course.title}
                                  className="aspect-square rounded-md object-cover"
                                  height="64"
                                  src={course.image}
                                  width="64"
                                />
                               ) : (
                                <CourseImageFallback title={course.title} />
                               )}
                          </TableCell>
                          <TableCell className="font-medium">{course.title}</TableCell>
                          <TableCell>
                          <Badge variant="outline">{course.category}</Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                          {course.instructor}
                          </TableCell>
                           <TableCell className="hidden md:table-cell">
                          {course.lessons.length}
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
                                  <DropdownMenuItem onClick={() => handleViewCourse(course)}>
                                    <Eye className="mr-2 h-4 w-4"/>
                                    View Details
                                  </DropdownMenuItem>
                                  <Link href={`/admin/courses/edit/${course.id}`} passHref>
                                      <DropdownMenuItem>Edit</DropdownMenuItem>
                                  </Link>
                                  <DropdownMenuItem onClick={() => handleOpenQuizGenerator(course)}>
                                      <Sparkles className="mr-2 h-4 w-4 text-primary" />
                                      Generate Quiz
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                   <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                           <button className="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full text-destructive">
                                                <Trash2 className="mr-2 h-4 w-4"/> Delete
                                           </button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete the course "{course.title}".
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDeleteCourse(course.id)} className="bg-destructive hover:bg-destructive/90">
                                                    Yes, delete course
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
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

      {/* Import Course Dialog */}
      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
          <DialogContent className="sm:max-w-[625px]">
              <DialogHeader>
                  <DialogTitle>Import Course from Content</DialogTitle>
                  <DialogDescription>
                      Paste any course content (e.g., from a webpage, document) below. The AI will structure it into a course with a title, description, and lessons.
                  </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                  <div className="space-y-2">
                      <Label htmlFor="import-content">Course Content</Label>
                      <Textarea 
                        id="import-content" 
                        value={importContent} 
                        onChange={e => setImportContent(e.target.value)} 
                        placeholder="Paste your course syllabus, article, or any text content here..."
                        className="min-h-[300px]"
                      />
                  </div>
              </div>
              <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsImportModalOpen(false)}>Cancel</Button>
                  <Button onClick={handleImportCourse} disabled={isImporting}>
                      {isImporting ? <Loader className="mr-2 h-4 w-4 animate-spin"/> : <Download className="mr-2 h-4 w-4" />}
                      Import Course
                  </Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>
      
      {/* Create New Course Dialog */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Add New Course</DialogTitle>
                  <DialogDescription>
                      Fill out the details for the new course.
                  </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">Title</Label>
                    <Input id="title" value={newCourseData.title} onChange={(e) => setNewCourseData({...newCourseData, title: e.target.value})} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">Description</Label>
                    <Textarea id="description" value={newCourseData.description} onChange={(e) => setNewCourseData({...newCourseData, description: e.target.value})} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right">Category</Label>
                    <Input id="category" value={newCourseData.category} onChange={(e) => setNewCourseData({...newCourseData, category: e.target.value})} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="duration" className="text-right">Duration</Label>
                    <Input id="duration" value={newCourseData.duration} onChange={(e) => setNewCourseData({...newCourseData, duration: e.target.value})} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="instructor" className="text-right">Instructor</Label>
                    <Input id="instructor" value={newCourseData.instructor} onChange={(e) => setNewCourseData({...newCourseData, instructor: e.target.value})} className="col-span-3" />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="image" className="text-right">Image URL</Label>
                    <Input id="image" value={newCourseData.image} onChange={(e) => setNewCourseData({...newCourseData, image: e.target.value})} className="col-span-3" placeholder="Optional, leave blank for default" />
                </div>
              </div>
              <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateCourse}>Create Course</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>
      
      {/* View Course Details Dialog */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
            <DialogContent className="sm:max-w-2xl">
                {selectedCourse && (
                    <>
                        <DialogHeader>
                            <DialogTitle>{selectedCourse.title}</DialogTitle>
                            <DialogDescription>
                                {selectedCourse.description}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 max-h-[60vh] overflow-y-auto p-1">
                            <p><strong>Category:</strong> {selectedCourse.category}</p>
                            <p><strong>Instructor:</strong> {selectedCourse.instructor}</p>
                            <p><strong>Duration:</strong> {selectedCourse.duration}</p>
                            <h4 className="font-semibold mt-4">Lessons:</h4>
                            {selectedCourse.lessons.length > 0 ? (
                                <ul className="list-disc pl-5 space-y-1">
                                    {selectedCourse.lessons.map(lesson => (
                                        <li key={lesson.id} className="text-sm">
                                            {lesson.title} <Badge variant="secondary">{lesson.type}</Badge>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">No lessons have been added to this course yet.</p>
                            )}
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>

        {/* Generate Quiz Dialog */}
        <Dialog open={isQuizModalOpen} onOpenChange={setIsQuizModalOpen}>
            <DialogContent>
                 {selectedCourse && (
                    <>
                        <DialogHeader>
                            <DialogTitle>Generate Quiz for &quot;{selectedCourse.title}&quot;</DialogTitle>
                            <DialogDescription>Select the lessons you want to include in the quiz. The AI will generate questions based on the content.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                            {selectedCourse.lessons.length > 0 ? selectedCourse.lessons.map(lesson => (
                                <div key={lesson.id} className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted">
                                    <Checkbox
                                        id={`lesson-${lesson.id}`}
                                        onCheckedChange={() => handleLessonSelection(lesson)}
                                        checked={selectedLessons.some(l => l.id === lesson.id)}
                                    />
                                    <label htmlFor={`lesson-${lesson.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex-1 cursor-pointer">
                                        {lesson.title}
                                    </label>
                                </div>
                            )) : (
                                <p className="text-muted-foreground text-center">This course has no lessons to generate a quiz from.</p>
                            )}
                        </div>
                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setIsQuizModalOpen(false)}>Cancel</Button>
                            <Button onClick={handleGenerateQuiz} disabled={isGeneratingQuiz || selectedLessons.length === 0}>
                                {isGeneratingQuiz ? <Loader className="animate-spin mr-2 h-4 w-4"/> : <Sparkles className="mr-2 h-4 w-4"/>}
                                Generate Quiz
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    </>
  );
}
