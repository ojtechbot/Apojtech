
import Link from "next/link";
import { assignments } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function AssignmentsPage() {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Graded":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "Submitted":
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
        case "Graded":
            return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700/40";
        case "Submitted":
            return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-700/40";
        default:
            return "bg-muted text-muted-foreground border-border";
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Assignments
        </h1>
        <p className="text-muted-foreground">
          View and submit your course assignments.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map((assignment) => (
          <Card key={assignment.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-headline text-lg">{assignment.title}</CardTitle>
                <Badge className={cn("text-xs", getStatusColor(assignment.status))}>
                  {getStatusIcon(assignment.status)}
                  <span className="ml-1.5">{assignment.status}</span>
                </Badge>
              </div>
              <CardDescription>For course: {assignment.courseName}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
               <p className="text-sm text-muted-foreground h-20 overflow-hidden text-ellipsis">{assignment.description}</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                    <p>Due: {assignment.dueDate}</p>
                    {assignment.grade && <p className="font-semibold text-foreground">Grade: {assignment.grade}</p>}
                </div>
                <Link href={`/assignments/${assignment.id}`} passHref>
                    <Button variant="secondary" size="sm">
                    <span>View</span>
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
