
"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import type { Lesson } from "@/lib/data";
import { GripVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface LessonDndProps {
    initialLessons: Lesson[];
    onLessonsChange: (lessons: Lesson[]) => void;
}

export function LessonDnd({ initialLessons, onLessonsChange }: LessonDndProps) {

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(initialLessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    onLessonsChange(items);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="lessons">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
            {initialLessons.map((lesson, index) => (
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
