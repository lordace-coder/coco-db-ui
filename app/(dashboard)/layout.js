'use client';

import { useEffect, useState, createContext, useContext } from 'react';
import Sidebar from '@/layouts/partials/Sidebar';
import DashboardHeader from '@/layouts/partials/DashboardHeader';
import AuthGuard from '@/layouts/components/AuthGuard';

// Sidebar context for mobile toggle
const SidebarContext = createContext();
export const useSidebar = () => useContext(SidebarContext);

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Hide main header and footer for dashboard
    const header = document.querySelector('.header');
    const footer = document.querySelector('footer');
    const headerFix = document.querySelector('.header-height-fix');
    if (header) header.style.display = 'none';
    if (footer) footer.style.display = 'none';
    if (headerFix) headerFix.style.display = 'none';

    // Check if mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      if (header) header.style.display = '';
      if (footer) footer.style.display = '';
      if (headerFix) headerFix.style.display = '';
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  return (
    <AuthGuard>
      <SidebarContext.Provider value={{ sidebarOpen, setSidebarOpen, isMobile }}>
        <div className="min-h-screen bg-gray-950">
          {/* Mobile overlay */}
          {sidebarOpen && isMobile && (
            <div
              className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <Sidebar />

          <div className="lg:pl-64 flex flex-col min-h-screen">
            <DashboardHeader />
            <main className="flex-1 p-4 sm:p-6 lg:p-8">
              <div className="max-w-7xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
      </SidebarContext.Provider>
    </AuthGuard>
  );
}
