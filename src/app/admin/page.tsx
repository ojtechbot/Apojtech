
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppPreloader } from '@/components/layout/preloader';

export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/dashboard');
  }, [router]);

  return <AppPreloader />;
}
