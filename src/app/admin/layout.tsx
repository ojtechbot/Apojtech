
"use client";

import { SidebarProvider } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/hooks/use-auth';
import { AppPreloader } from '@/components/layout/preloader';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // The login page handles its own logic and layout.
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  useEffect(() => {
    // If we are not loading and there's no user, or the user is not an admin,
    // redirect to the login page.
    if (!loading && (!user || user.email !== "aziptechinc@gmail.com")) {
      router.replace('/admin/login');
    }
  }, [user, loading, router]);
  
  // While loading, or if the user is not the correct admin, show a preloader.
  // This prevents content from flashing before the redirect happens.
  if (loading || !user || user.email !== "aziptechinc@gmail.com") {
    return <AppPreloader />;
  }
  
  // If the user is an admin, render the full admin layout.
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
