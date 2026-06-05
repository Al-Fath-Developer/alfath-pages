'use client';

import { useState, type ReactNode } from 'react';

import MobileMenu from './MobileMenu';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

interface InternalShellProps {
  children: ReactNode;
}

export default function InternalShell({ children }: InternalShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream-50 flex items-stretch">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
