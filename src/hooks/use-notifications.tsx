
"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useAuth } from './use-auth';

export interface Notification {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  read: boolean;
  path?: string;
  recipientEmail?: string | null; // null or undefined for global notifications
}

interface NotificationContextType {
  notifications: Notification[];
  hasUnread: boolean;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Use a single key for all notifications to allow inter-user communication in this demo.
// In a real app, notifications would be handled by a backend.
const GLOBAL_NOTIFICATIONS_KEY = 'global_notifications';

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [userNotifications, setUserNotifications] = useState<Notification[]>([]);
  const [hasUnread, setHasUnread] = useState(false);

  // Load all notifications from localStorage on mount
  useEffect(() => {
    try {
      const storedNotifications = localStorage.getItem(GLOBAL_NOTIFICATIONS_KEY);
      if (storedNotifications) {
        setAllNotifications(JSON.parse(storedNotifications));
      }
    } catch (error) {
        console.error("Failed to parse notifications from localStorage", error);
    }
  }, []);

  // Filter notifications for the current user
  useEffect(() => {
    if (user) {
      const filtered = allNotifications.filter(n => 
        !n.recipientEmail || n.recipientEmail === user.email
      );
      setUserNotifications(filtered);
      setHasUnread(filtered.some(n => !n.read));
    } else {
      setUserNotifications([]);
      setHasUnread(false);
    }
  }, [user, allNotifications]);

  // Persist all notifications to localStorage whenever they change
  useEffect(() => {
      try {
        localStorage.setItem(GLOBAL_NOTIFICATIONS_KEY, JSON.stringify(allNotifications));
      } catch (error) {
        console.error("Failed to save notifications to localStorage", error);
      }
  }, [allNotifications]);
  
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
      const newNotification: Notification = {
          ...notification,
          id: `notif-${Date.now()}-${Math.random()}`, // Add random to avoid collision
          timestamp: Date.now(),
          read: false,
      };
      setAllNotifications(prev => [newNotification, ...prev]);
  }, []);

  const markAllAsRead = useCallback(() => {
    if (!user) return;
    setAllNotifications(prev => 
      prev.map(n => 
        !n.recipientEmail || n.recipientEmail === user.email ? { ...n, read: true } : n
      )
    );
  }, [user]);

  const deleteNotification = useCallback((id: string) => {
    // This will delete the notification for all users in this demo implementation
    setAllNotifications(prev => prev.filter(n => n.id !== id));
  }, []);


  const value = { 
    notifications: userNotifications, 
    hasUnread, 
    addNotification, 
    markAllAsRead, 
    deleteNotification 
  };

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
