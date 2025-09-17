
"use server";

import {
  createCourseFromContent,
  type CreateCourseFromContentInput,
} from "@/ai/flows/create-course-from-content-flow";
import {
  generateQuizFromContent,
  type GenerateQuizFromContentInput,
  type GenerateQuizFromContentOutput,
} from "@/ai/flows/generate-quiz-from-content-flow";
import {
    generateCourseImage,
    type GenerateCourseImageInput,
} from "@/ai/flows/generate-course-image-flow";
import {
    generateLessonAudio,
    type GenerateLessonAudioInput,
} from "@/ai/flows/generate-lesson-audio-flow";
import { db, storage } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import type { Course } from "@/lib/types";

// This action now handles both course structure and banner image generation.
export async function createCourseAndBannerAction(
  values: CreateCourseFromContentInput
): Promise<{ result: { course: Course } | null; error: string | null }> {
  try {
    // Step 1: Generate course structure from content
    const courseResult = await createCourseFromContent(values);
    if(!courseResult.course) throw new Error("Course content generation failed.");
    
    // Step 2: Generate banner image from course title and description
    const imageResult = await generateCourseImage({
      title: courseResult.course.title,
      description: courseResult.course.description,
    });

    // Step 3: Upload the generated image to Firebase Storage
    const storageRef = ref(storage, `course_banners/${Date.now()}.png`);
    const uploadResult = await uploadString(storageRef, imageResult.imageDataUri.split(',')[1], 'base64', { contentType: 'image/png' });
    const imageURL = await getDownloadURL(uploadResult.ref);

    // Step 4: Assemble the full course object with the image URL
    const newCourseData: Omit<Course, 'id'> = {
      ...courseResult.course,
      image: imageURL,
      instructor: "AI Generated",
      instructorAvatar: "",
      duration: `${courseResult.course.lessons.length * 5} min read`,
      category: "AI Generated",
      schedule: [],
      createdAt: serverTimestamp(),
    };
    
    // Step 5: Save the new course to Firestore
    const docRef = await addDoc(collection(db, "courses"), newCourseData);
    
    return { result: { course: { ...newCourseData, id: docRef.id, createdAt: new Date() } }, error: null };

  } catch (e: any) {
    console.error("Course creation error:", e);
    return {
      result: null,
      error: "An error occurred while creating the course. Please try again.",
    };
  }
}

export async function generateQuizAction(
  values: GenerateQuizFromContentInput
): Promise<{ result: GenerateQuizFromContentOutput | null; error: string | null }> {
  try {
    const result = await generateQuizFromContent(values);
    return { result, error: null };
  } catch (e: any) {
    console.error("Quiz generation error:", e);
    return {
      result: null,
      error: "An error occurred while generating the quiz. Please try again.",
    };
  }
}

export async function generateAudioAction(values: GenerateLessonAudioInput): Promise<{ audioUrl: string | null; error: string | null }> {
    try {
        const audioResult = await generateLessonAudio(values);

        const storageRef = ref(storage, `lesson_audio/${Date.now()}.wav`);
        const uploadResult = await uploadString(storageRef, audioResult.audioDataUri.split(',')[1], 'base64', { contentType: 'audio/wav' });
        const audioURL = await getDownloadURL(uploadResult.ref);

        return { audioUrl: audioURL, error: null };
    } catch(e: any) {
        console.error("Audio generation error:", e);
        return { audioUrl: null, error: "Failed to generate or save audio." };
    }
}
