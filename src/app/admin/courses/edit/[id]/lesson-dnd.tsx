
"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import type { Lesson } from "@/lib/types";
import { GripVertical, Sparkles, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface LessonDndProps {
    lessons: Lesson[];
    onLessonsChange: (lessons: Lesson[]) => void;
    onGenerateAudio: (lessonId: string) => void;
    generatingAudioFor: string | null;
}

export function LessonDnd({ lessons, onLessonsChange, onGenerateAudio, generatingAudioFor }: LessonDndProps) {

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(lessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    onLessonsChange(items);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="lessons">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
            {lessons.map((lesson, index) => (
              <Draggable key={lesson.id} draggableId={lesson.id} index={index}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className="flex items-center gap-2 p-3 rounded-md border bg-card hover:bg-muted"
                  >
                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                    <p className="font-medium flex-1">{lesson.title}</p>
                    <Badge variant="outline" className="text-xs">{lesson.type}</Badge>
                    {lesson.type === 'text' && (
                        lesson.audioUrl ? (
                            <Badge variant="secondary" className="text-green-600">
                                <Volume2 className="h-4 w-4 mr-1"/> Audio Available
                            </Badge>
                        ) : (
                            <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={(e) => { e.stopPropagation(); onGenerateAudio(lesson.id); }}
                                disabled={generatingAudioFor === lesson.id}
                            >
                                <Sparkles className="h-4 w-4 mr-2" />
                                {generatingAudioFor === lesson.id ? "Generating..." : "Generate Audio"}
                            </Button>
                        )
                    )}
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
