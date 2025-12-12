'use client';

import { ReactNode, Suspense } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
}

function NavbarWrapper() {
  return <Navbar />;
}

function FooterWrapper() {
  return <Footer />;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Suspense fallback={<div style={{ height: '60px' }} />}>
        <NavbarWrapper />
      </Suspense>
      <main style={{ flex: 1 }}>
        {children}
      </main>
      <Suspense fallback={<div style={{ height: '200px' }} />}>
        <FooterWrapper />
      </Suspense>
    </div>
  );
}
