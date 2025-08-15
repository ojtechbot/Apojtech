
"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { useAuth } from './use-auth';

interface UnreadDiscussionsContextType {
  unreadCount: number;
  markAsRead: (postId: string) => void;
  setAllPosts: (postIds: string[]) => void;
}

const UnreadDiscussionsContext = createContext<UnreadDiscussionsContextType | undefined>(undefined);

export function UnreadDiscussionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [allPostIds, setAllPosts] = useState<string[]>([]);
  const [readPostIds, setReadPostIds] = useState<Set<string>>(new Set());
  
  const storageKey = user ? `read_discussions_${user.uid}` : null;

  useEffect(() => {
    if (storageKey) {
      try {
        const storedReadPosts = localStorage.getItem(storageKey);
        if (storedReadPosts) {
          setReadPostIds(new Set(JSON.parse(storedReadPosts)));
        } else {
          setReadPostIds(new Set());
        }
      } catch (error) {
        console.error("Failed to load read discussions from localStorage", error);
        setReadPostIds(new Set());
      }
    } else {
        setReadPostIds(new Set());
    }
  }, [storageKey]);

  const markAsRead = useCallback((postId: string) => {
    setReadPostIds(prevReadIds => {
      const newReadIds = new Set(prevReadIds);
      newReadIds.add(postId);
      if (storageKey) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(Array.from(newReadIds)));
        } catch (error) {
             console.error("Failed to save read discussions to localStorage", error);
        }
      }
      return newReadIds;
    });
  }, [storageKey]);
  
  const unreadCount = allPostIds.filter(id => !readPostIds.has(id)).length;
  
  const value = { unreadCount, markAsRead, setAllPosts };

  return (
    <UnreadDiscussionsContext.Provider value={value}>
      {children}
    </UnreadDiscussionsContext.Provider>
  );
}

export function useUnreadDiscussions() {
  const context = useContext(UnreadDiscussionsContext);
  if (context === undefined) {
    throw new Error('useUnreadDiscussions must be used within an UnreadDiscussionsProvider');
  }
  return context;
}
