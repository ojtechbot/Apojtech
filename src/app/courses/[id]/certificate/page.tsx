
import { notFound } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import type { Course } from "@/lib/types";
import { CertificateClientPage } from "./certificate-client-page";


export async function generateStaticParams() {
  try {
    const coursesSnapshot = await getDocs(collection(db, "courses"));
    return coursesSnapshot.docs.map((doc) => ({
      id: doc.id,
    }));
  } catch (error) {
    console.error("Error generating static params for certificates:", error);
    return [];
  }
}

async function getCourse(id: string): Promise<Course | null> {
    try {
        const courseDoc = await getDoc(doc(db, "courses", id));
        if (courseDoc.exists()) {
            return { id: courseDoc.id, ...courseDoc.data() } as Course;
        }
        return null;
    } catch (error) {
        console.error("Error fetching course:", error);
        return null;
    }
}

export default async function CertificatePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const course = await getCourse(id);

  if (!course) {
    notFound();
  }

  return <CertificateClientPage course={course} />;
}
