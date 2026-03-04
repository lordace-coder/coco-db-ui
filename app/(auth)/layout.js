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
     {children}
     
    </div>
  );
}
