'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function AuthLayout({ children }) {
  useEffect(() => {
    // Hide main header and footer for auth pages
    const header = document.querySelector('.header');
    const footer = document.querySelector('footer');
    const headerFix = document.querySelector('.header-height-fix');
    if (header) header.style.display = 'none';
    if (footer) footer.style.display = 'none';
    if (headerFix) headerFix.style.display = 'none';

    return () => {
      if (header) header.style.display = '';
      if (footer) footer.style.display = '';
      if (headerFix) headerFix.style.display = '';
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="py-4 px-6 border-b border-gray-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          </div>
          <span className="text-xl font-semibold text-gray-100">CocoDB</span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 text-center text-sm text-gray-500 border-t border-gray-800">
        © 2024 CocoDB. All rights reserved.
      </footer>
    </div>
  );
}
