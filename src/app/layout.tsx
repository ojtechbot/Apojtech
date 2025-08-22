
"use client";

import './globals.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { Toaster } from '@/components/ui/toaster';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { AppPreloader } from '@/components/layout/preloader';
import { ThemeProvider } from '@/components/theme-provider';
import { BottomNav } from '@/components/layout/bottom-nav';
import { NotificationProvider } from '@/hooks/use-notifications';
import { UnreadDiscussionsProvider } from '@/hooks/use-unread-discussions';

// This is the main layout for non-admin pages
function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = useAuth();
  
  return (
      <SidebarProvider>
        <div className="relative flex min-h-screen w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 bg-background p-4 sm:p-6 lg:p-8 overflow-auto pb-20 sm:pb-8">
              {children}
            </main>
            {user && <BottomNav />}
          </div>
        </div>
      </SidebarProvider>
  );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
    const pathname = usePathname();
    const isAdminRoute = pathname.startsWith('/admin');
    const isAuthRoute = ['/admin/login', '/auth'].includes(pathname);
    const { loading } = useAuth();

    if (loading) {
        return <AppPreloader />;
    }

    if (isAuthRoute || isAdminRoute) {
        return (
             <html lang="en" suppressHydrationWarning>
                <head>
                    <title>APOJ LMS Lite</title>
                    <meta name="description" content="An LMS for students and administrators by APOJTECH" />
                    <link rel="preconnect" href="https://fonts.googleapis.com" />
                    <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                    />
                    <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
                    rel="stylesheet"
                    ></link>
                </head>
                <body className="font-body antialiased">
                    <AuthProvider>
                        <NotificationProvider>
                            <UnreadDiscussionsProvider>
                                <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
                                    {children}
                                    <Toaster />
                                </ThemeProvider>
                            </UnreadDiscussionsProvider>
                        </NotificationProvider>
                    </AuthProvider>
                </body>
            </html>
        )
    }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>APOJ LMS Lite</title>
        <meta name="description" content="An LMS for students and administrators by APOJTECH" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        ></link>
      </head>
      
      <body className="font-body antialiased">
        <AuthProvider>
          <NotificationProvider>
            <UnreadDiscussionsProvider>
                <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
                >
                    <AppLayout>{children}</AppLayout>
                    <Toaster />
                </ThemeProvider>
            </UnreadDiscussionsProvider>
          </NotificationProvider>
        </AuthProvider>
      </body>
      
    </html>
  );
}
