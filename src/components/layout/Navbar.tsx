'use client';

import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import '@/styles/header.css';

export default function Navbar() {
  const { isDarkMode, toggleTheme } = useTheme();
  const { getCartCount, setIsCartOpen } = useCart();
  const { isAuthenticated, user, logout, isAdmin } = useAuth();
  const cartCount = getCartCount();

  return (
    <header className="header">
      <nav className="navbar">
        <Link href="/" className="nav-brand">
          Cejack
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
          {isAdmin && (
            <li className="nav-item admin-link">
              <Link href="/admin">⚙️ ADMIN</Link>
            </li>
          )}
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

          <button 
            className="cart-toggle"
            onClick={() => setIsCartOpen(true)}
            aria-label="Abrir carrito"
          >
            🛒
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="user-menu">
              <Link href="/perfil" className="user-greeting">
                👤 {user?.name?.split(' ')[0]}
              </Link>
              <button className="logout-btn" onClick={logout}>
                Salir
              </button>
            </div>
          ) : (
            <Link href="/login" className="login-btn">
              LOGIN
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
