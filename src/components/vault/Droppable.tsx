
"use client";

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { cn } from '@/lib/utils';

interface DroppableProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  isOverClassName?: string;
}

export function Droppable({ id, children, className, isOverClassName }: DroppableProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className={cn(className, isOver && isOverClassName)}>
      {children}
    </div>
  );
}
