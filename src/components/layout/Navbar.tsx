'use client';

import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import '@/styles/header.css';

export default function Navbar() {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <header className="header">
      <nav className="navbar">
        <Link href="/" className="nav-brand">
          MyApp
        </Link>

        <ul className="nav-menu">
          <li className="nav-item">
            <Link href="/">INICIO</Link>
          </li>
          <li className="nav-item">
            <Link href="/productos">PRODUCTOS</Link>
          </li>
          <li className="nav-item">
            <Link href="/acerca-de">ACERCA DE</Link>
          </li>
          <li className="nav-item">
            <Link href="/blog">BLOG</Link>
          </li>
        </ul>

        <div className="nav-actions">
          <button 
            className="theme-toggle" 
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={isDarkMode ? 'Modo claro' : 'Modo oscuro'}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
          <Link href="/login" className="login-btn">
            LOGIN
          </Link>
        </div>
      </nav>
    </header>
  );
}
