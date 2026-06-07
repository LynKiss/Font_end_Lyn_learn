'use client';

import { Navbar } from '@/layouts/navbar';
import { Spinner } from '@/components/ui';
import { useRequireAuth } from '@/hooks/use-require-auth';

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useRequireAuth();

  if (loading || !user) return <Spinner />;

  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
