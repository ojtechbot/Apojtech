
"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useAuth } from './use-auth';

export interface Notification {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  read: boolean;
  path?: string; // Add optional path for navigation
}

interface NotificationContextType {
  notifications: Notification[];
  hasUnread: boolean;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasUnread, setHasUnread] = useState(false);

  const getStorageKey = useCallback(() => {
    return user ? `notifications_${user.uid}` : null;
  }, [user]);

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        const storedNotifications = localStorage.getItem(storageKey);
        if (storedNotifications) {
          const parsed = JSON.parse(storedNotifications);
          setNotifications(parsed);
          setHasUnread(parsed.some((n: Notification) => !n.read));
        }
      } catch (error) {
          console.error("Failed to parse notifications from localStorage", error);
          setNotifications([]);
      }
    } else {
        setNotifications([]); // Clear notifications if no user
    }
  }, [user, getStorageKey]);

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(notifications));
        setHasUnread(notifications.some(n => !n.read));
      } catch (error) {
        console.error("Failed to save notifications to localStorage", error);
      }
    }
  }, [notifications, getStorageKey]);
  
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
      const newNotification: Notification = {
          ...notification,
          id: `notif-${Date.now()}`,
          timestamp: Date.now(),
          read: false,
      };
      setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const markAllAsRead = useCallback(() => {
      setNotifications(prev => 
        prev.map(n => ({...n, read: true}))
      );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);


  const value = { notifications, hasUnread, addNotification, markAllAsRead, deleteNotification };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
