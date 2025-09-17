
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreVertical, PlusCircle, Trash2, XIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from "@/components/ui/textarea";
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import type { Quiz, Course, Question } from "@/lib/types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  const [newQuizData, setNewQuizData] = useState<{ title: string; courseName: string; questions: Question[] }>({
    title: "",
    courseName: "",
    questions: [{ text: "", answers: ["", "", "", ""], correctAnswer: 0 }],
  });

  const { toast } = useToast();

  useEffect(() => {
    const quizzesQuery = query(collection(db, "quizzes"), orderBy("createdAt", "desc"));
    const unsubscribeQuizzes = onSnapshot(quizzesQuery, (snapshot) => {
      const quizzesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Quiz);
      setQuizzes(quizzesData);
      setIsLoading(false);
    });

    const coursesQuery = query(collection(db, "courses"), orderBy("title", "asc"));
    const unsubscribeCourses = onSnapshot(coursesQuery, (snapshot) => {
      const coursesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Course);
      setCourses(coursesData);
    });

    return () => {
      unsubscribeQuizzes();
      unsubscribeCourses();
    };
  }, []);

  const resetForm = () => {
    setNewQuizData({
      title: "",
      courseName: "",
      questions: [{ text: "", answers: ["", "", "", ""], correctAnswer: 0 }],
    });
  };

  const handleCreateQuiz = async () => {
    if (!newQuizData.title || !newQuizData.courseName) {
      toast({ variant: "destructive", title: "Missing fields", description: "Please fill out title and select a course." });
      return;
    }
    
    // Validate questions
    for (const q of newQuizData.questions) {
        if (!q.text.trim() || q.answers.some(a => !a.trim())) {
            toast({ variant: "destructive", title: "Incomplete Question", description: "Please fill out all fields for every question."});
            return;
        }
    }

    const newQuiz: Omit<Quiz, 'id'> = {
      ...newQuizData,
      createdAt: serverTimestamp(),
    };

    await addDoc(collection(db, "quizzes"), newQuiz);
    
    toast({ title: "Quiz Created", description: `The quiz "${newQuiz.title}" has been successfully created.` });
    
    setIsCreateModalOpen(false);
    resetForm();
  };
  
  const handleDeleteQuiz = async (quizId: string) => {
    await deleteDoc(doc(db, "quizzes", quizId));
    toast({ title: "Quiz Deleted", description: "The quiz has been removed." });
  };

  const handleQuestionChange = (index: number, field: 'text' | 'answers' | 'correctAnswer', value: any) => {
    const updatedQuestions = [...newQuizData.questions];
    if (field === 'answers') {
        updatedQuestions[index].answers = value;
    } else {
        (updatedQuestions[index] as any)[field] = value;
    }
    setNewQuizData({ ...newQuizData, questions: updatedQuestions });
  };
  
  const handleAnswerChange = (qIndex: number, aIndex: number, value: string) => {
      const updatedQuestions = [...newQuizData.questions];
      updatedQuestions[qIndex].answers[aIndex] = value;
      setNewQuizData({ ...newQuizData, questions: updatedQuestions });
  }

  const addQuestion = () => {
      setNewQuizData({
          ...newQuizData,
          questions: [...newQuizData.questions, { text: "", answers: ["", "", "", ""], correctAnswer: 0 }]
      });
  };

  const removeQuestion = (index: number) => {
      if (newQuizData.questions.length > 1) {
          const updatedQuestions = newQuizData.questions.filter((_, i) => i !== index);
          setNewQuizData({ ...newQuizData, questions: updatedQuestions });
      }
  };

  return (
    <>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
              Quizzes
            </h1>
            <p className="text-muted-foreground">
              Create and manage quizzes for courses.
            </p>
          </div>
          <Button onClick={() => { resetForm(); setIsCreateModalOpen(true); }}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Quiz
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Quizzes</CardTitle>
            <CardDescription>A list of all quizzes in the system.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : quizzes.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Questions</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quizzes.map((quiz) => (
                    <TableRow key={quiz.id}>
                      <TableCell className="font-medium">{quiz.title}</TableCell>
                      <TableCell>{quiz.courseName}</TableCell>
                      <TableCell>{quiz.questions.length}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <button className="relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full text-destructive">
                                      <Trash2 className="mr-2 h-4 w-4"/> Delete
                                  </button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>This action cannot be undone. This will permanently delete the quiz "{quiz.title}".</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteQuiz(quiz.id)} className="bg-destructive hover:bg-destructive/90">Yes, delete quiz</AlertDialogAction>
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
                No quizzes have been created yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create New Quiz</DialogTitle>
            <DialogDescription>
              Fill in the details below to create a new quiz.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto px-1">
            <div className="space-y-2">
              <Label htmlFor="title">Quiz Title</Label>
              <Input id="title" value={newQuizData.title} onChange={e => setNewQuizData({ ...newQuizData, title: e.target.value })} placeholder="e.g., Introduction to JavaScript" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="courseName">Course</Label>
              <Select onValueChange={value => setNewQuizData({ ...newQuizData, courseName: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={course.title}>{course.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-4">
                <Label>Questions</Label>
                {newQuizData.questions.map((q, qIndex) => (
                    <Card key={qIndex} className="bg-muted/50 p-4">
                        <div className="flex justify-between items-center mb-2">
                            <Label>Question {qIndex + 1}</Label>
                            {newQuizData.questions.length > 1 && (
                                <Button variant="ghost" size="icon" onClick={() => removeQuestion(qIndex)}><XIcon className="h-4 w-4"/></Button>
                            )}
                        </div>
                        <Textarea 
                            placeholder="Enter the question text"
                            value={q.text}
                            onChange={e => handleQuestionChange(qIndex, 'text', e.target.value)}
                            className="mb-4"
                        />
                        <RadioGroup 
                            value={String(q.correctAnswer)} 
                            onValueChange={(value) => handleQuestionChange(qIndex, 'correctAnswer', parseInt(value))}
                        >
                            {q.answers.map((ans, aIndex) => (
                                <div key={aIndex} className="flex items-center gap-2">
                                    <RadioGroupItem value={String(aIndex)} id={`q${qIndex}a${aIndex}`} />
                                    <Input
                                        placeholder={`Answer ${aIndex + 1}`}
                                        value={ans}
                                        onChange={(e) => handleAnswerChange(qIndex, aIndex, e.target.value)}
                                    />
                                </div>
                            ))}
                        </RadioGroup>
                    </Card>
                ))}
                <Button variant="outline" onClick={addQuestion}>Add Another Question</Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateQuiz}>Create Quiz</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
