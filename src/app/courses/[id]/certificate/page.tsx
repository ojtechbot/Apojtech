
"use client";

import { useEffect, useState } from "react";
import { getCourseById, courses } from "@/lib/data";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Loader, Printer, Download, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CertificateDisplay } from "./certificate-display";
import Link from "next/link";

export async function generateStaticParams() {
  return courses.map((course) => ({
    id: course.id,
  }));
}

export default function CertificatePage() {
  const params = useParams();
  const id = params.id as string;
  const course = getCourseById(id);
  const { user } = useAuth();

  const [completionDate, setCompletionDate] = useState<Date | null>(null);

  useEffect(() => {
    // This ensures the date is generated on the client-side
    // to avoid server/client mismatch errors.
    setCompletionDate(new Date());
  }, []);

  if (!course) {
    notFound();
  }

  if (!user || !completionDate) {
    return <div className="flex justify-center items-center h-96"><Loader className="animate-spin" /></div>;
  }
  
  const handlePrint = () => {
      window.print();
  }

  return (
    <div className="flex flex-col gap-8 items-center">
        <div>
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
        <div className="w-full @media print:p-0">
             <CertificateDisplay 
                studentName={user.displayName || user.email || "Valued Student"}
                courseName={course.title}
                instructorName={course.instructor}
                completionDate={completionDate}
            />
        </div>
        <style jsx global>{`
            @media print {
                body {
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                nav, header, footer, button, a, div > a, div > div > a, .no-print {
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
