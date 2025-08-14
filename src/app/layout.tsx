
"use client";

import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { Toaster } from '@/components/ui/toaster';
import { AppPreloader } from '@/components/layout/preloader';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

// This is a client component
function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const noLayoutRoutes = ['/admin/login', '/signin', '/signup'];
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  if (!isClient) {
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
      <AppLayout>{children}</AppLayout>
    </html>
  );
}
