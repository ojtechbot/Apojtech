
"use client";

import { SidebarProvider } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/hooks/use-auth';
import { AppPreloader } from '@/components/layout/preloader';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.email !== "aziptechinc@gmail.com")) {
      router.replace('/admin/login');
    }
  }, [user, loading, router]);
  
  if (loading || !user || user.email !== "aziptechinc@gmail.com") {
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
