
"use client";

import { Logo } from "@/components/icons";
import { format } from "date-fns";

interface CertificateDisplayProps {
    studentName: string;
    courseName: string;
    instructorName: string;
    completionDate: Date;
}

export function CertificateDisplay({ studentName, courseName, instructorName, completionDate }: CertificateDisplayProps) {
    return (
        <div className="bg-background text-foreground p-8 rounded-lg border-4 border-primary/20 shadow-2xl max-w-4xl mx-auto aspect-[1.414/1] flex flex-col justify-between">
            <div className="text-center">
                 <div className="flex justify-center items-center gap-2 mb-2">
                    <Logo className="h-12 w-12 text-primary" />
                    <span className="text-2xl font-bold text-primary font-headline">APOJ LMS Lite</span>
                </div>
                <p className="text-2xl font-semibold tracking-widest text-muted-foreground uppercase">Certificate of Completion</p>
            </div>
            
            <div className="text-center my-8">
                <p className="text-lg text-muted-foreground mb-4">This certifies that</p>
                <p className="text-5xl font-bold font-headline text-primary">{studentName}</p>
                <p className="text-lg text-muted-foreground mt-4">has successfully completed the course</p>
                <h1 className="text-3xl font-semibold mt-2">{courseName}</h1>
            </div>

            <div className="flex justify-between items-end text-sm">
                <div className="text-center">
                    <p className="font-bold border-b-2 border-foreground/50 px-4 pb-1">{instructorName}</p>
                    <p className="text-xs text-muted-foreground mt-1">Instructor</p>
                </div>
                 <div className="text-center">
                    <p className="font-bold border-b-2 border-foreground/50 px-4 pb-1">{format(completionDate, "PPP")}</p>
                    <p className="text-xs text-muted-foreground mt-1">Date of Completion</p>
                </div>
            </div>
        </div>
    );
}
