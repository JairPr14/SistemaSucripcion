'use client';

import Link from 'next/link';
import '@/styles/footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Empresa</h3>
          <ul>
            <li>
              <Link href="/acerca-de">Acerca de Nosotros</Link>
            </li>
            <li>
              <Link href="/blog">Blog</Link>
            </li>
            <li>
              <Link href="/">Inicio</Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Productos</h3>
          <ul>
            <li>
              <Link href="/productos">Ver Productos</Link>
            </li>
            <li>
              <a href="#pricing">Precios</a>
            </li>
            <li>
              <a href="#features">Características</a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Soporte</h3>
          <ul>
            <li>
              <a href="mailto:info@example.com">Email</a>
            </li>
            <li>
              <a href="tel:+123456789">Contacto</a>
            </li>
            <li>
              <a href="#faq">Preguntas Frecuentes</a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Legales</h3>
          <ul>
            <li>
              <a href="#privacy">Privacidad</a>
            </li>
            <li>
              <a href="#terms">Términos de Servicio</a>
            </li>
            <li>
              <a href="#cookies">Política de Cookies</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} Novtiq. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
