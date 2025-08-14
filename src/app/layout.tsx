
"use client";

import './globals.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { Header } from '@/components/layout/header';
import { Toaster } from '@/components/ui/toaster';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { AppPreloader } from '@/components/layout/preloader';
import { useRouter } from 'next/navigation';
import { ThemeProvider } from '@/components/theme-provider';
import { AiTutor } from '@/components/layout/ai-tutor';

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.email !== "aziptechinc@gmail.com") {
      router.replace('/auth');
    }
  }, [user, loading, router]);
  
  if (loading || user?.email !== "aziptechinc@gmail.com") {
    return <AppPreloader />;
  }

  return (
    <SidebarProvider>
      <div className="relative flex min-h-screen w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 bg-background p-4 sm:p-6 lg:p-8 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}


// This is a client component
function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { loading } = useAuth();
  const noLayoutRoutes = ['/admin/login', '/auth'];
  const isAdminRoute = pathname.startsWith('/admin') && !noLayoutRoutes.includes(pathname);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || loading) {
    return (
      <body className="font-body antialiased">
         <AppPreloader />
      </body>
    );
  }
  
  if (noLayoutRoutes.includes(pathname)) {
    return (
       <body className="font-body antialiased">
          {children}
          <Toaster />
       </body>
    );
  }

  if (isAdminRoute) {
    return (
      <body className="font-body antialiased">
        <AdminLayout>{children}</AdminLayout>
        <Toaster />
        <AiTutor />
      </body>
    )
  }

  return (
    <body className="font-body antialiased">
      <SidebarProvider>
        <div className="relative flex min-h-screen w-full">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <main className="flex-1 bg-background p-4 sm:p-6 lg:p-8 overflow-auto">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
      <Toaster />
      <AiTutor />
    </body>
  );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
      
      <body>
        <AuthProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
             <AppLayout>{children}</AppLayout>
            </ThemeProvider>
        </AuthProvider>
      </body>
      
    </html>
  );
}
