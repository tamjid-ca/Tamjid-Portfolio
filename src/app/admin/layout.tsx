import type { Metadata } from 'next';
import React from 'react';
import { ToastProvider, Toaster } from '@/components/admin/ui/toast';
import { TooltipProvider } from '@/components/admin/ui/tooltip';
import './admin.css';

export const metadata: Metadata = {
  title: 'Admin CMS — MD. Tamjid Hossain Portfolio',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-cms-root">
      <TooltipProvider>
        <ToastProvider>
          {children}
          <Toaster />
        </ToastProvider>
      </TooltipProvider>
    </div>
  );
}
