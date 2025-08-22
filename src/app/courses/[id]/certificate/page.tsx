
"use client";

import { useEffect, useState } from "react";
import { getCourseById, courses } from "@/lib/data";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Loader, Printer, Download, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CertificateDisplay } from "./certificate-display";
import Link from "next/link";
import { Course } from "@/lib/data";

// This function is now required because this page is being statically exported.
export async function generateStaticParams() {
  return courses.map((course) => ({
    id: course.id,
  }));
}

export default function CertificatePage() {
  const params = useParams();
  const id = params.id as string;
  const { user, loading: authLoading } = useAuth();

  const [course, setCourse] = useState<Course | null | undefined>(null);
  const [completionDate, setCompletionDate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Data fetching and client-side date generation happen here
    // to avoid server/client mismatch.
    const fetchedCourse = getCourseById(id);
    setCourse(fetchedCourse);
    setCompletionDate(new Date());

    // Only stop loading once auth state is also resolved.
    if (!authLoading) {
        setIsLoading(false);
    }
  }, [id, authLoading]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-96"><Loader className="animate-spin" /></div>;
  }
  
  if (!course) {
    notFound();
  }
  
  if (!user) {
      return (
          <div className="text-center py-20">
            <p>Please sign in to view your certificate.</p>
            <Button asChild className="mt-4">
                <Link href="/auth">Sign In</Link>
            </Button>
          </div>
      )
  }
  
  const handlePrint = () => {
      window.print();
  }

  return (
    <div className="flex flex-col gap-8 items-center">
        <div className="no-print w-full max-w-4xl">
            <div className="flex items-center justify-between">
              <Link href={`/courses/${id}`} className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Course
              </Link>
              <div className="flex flex-col sm:flex-row gap-2">
                  <Button onClick={handlePrint} >
                      <Printer className="mr-2 h-4 w-4" />
                      Print Certificate
                  </Button>
                  <Button variant="outline" disabled>
                      <Download className="mr-2 h-4 w-4" />
                      Download as PDF (Coming Soon)
                  </Button>
              </div>
            </div>
        </div>
        <div className="w-full @media print:p-0">
             <CertificateDisplay 
                studentName={user.displayName || user.email || "Valued Student"}
                courseName={course.title}
                instructorName={course.instructor}
                completionDate={completionDate || new Date()} // Fallback just in case
            />
        </div>
        <style jsx global>{`
            @media print {
                body {
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                .no-print {
                    display: none !important;
                }
                main {
                    padding: 0 !important;
                    margin: 0 !important;
                }
            }
        `}</style>
    </div>
  );
}
