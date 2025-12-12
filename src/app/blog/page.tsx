'use client';

import Card from '@/components/common/Card';
import Link from 'next/link';

export default function Blog() {
  const posts = [
    {
      id: 1,
      titulo: 'Introducción a Next.js 14',
      fecha: '15 Dic 2024',
      autor: 'Juan Pérez',
      resumen: 'Descubre las nuevas características y mejoras en Next.js 14 que harán tu desarrollo más rápido',
      categoria: 'Tecnología',
    },
    {
      id: 2,
      titulo: 'Mejores prácticas en React',
      fecha: '10 Dic 2024',
      autor: 'María García',
      resumen: 'Aprende las mejores prácticas para escribir componentes React escalables y mantenibles',
      categoria: 'Desarrollo',
    },
    {
      id: 3,
      titulo: 'TypeScript para principiantes',
      fecha: '5 Dic 2024',
      autor: 'Carlos López',
      resumen: 'Una guía completa para empezar con TypeScript y mejorar la calidad de tu código',
      categoria: 'Tutorial',
    },
    {
      id: 4,
      titulo: 'CSS Modular y mantenible',
      fecha: '1 Dic 2024',
      autor: 'Ana Martínez',
      resumen: 'Estrategias para organizar tu CSS de forma eficiente y escalable en proyectos grandes',
      categoria: 'CSS',
    },
  ];

  return (
    <div className="container" style={{ padding: '2rem' }}>
      <section style={{ marginBottom: '3rem', paddingTop: '2rem' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '1rem' }}>Nuestro Blog</h1>
        <p style={{ textAlign: 'center', marginBottom: '3rem' }}>
          Artículos, tutoriales y noticias sobre desarrollo web
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        {posts.map((post) => (
          <Card key={post.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
              <span style={{ 
                backgroundColor: 'var(--color-primary)', 
                color: 'white', 
                padding: '0.25rem 0.75rem',
                borderRadius: '4px',
                fontSize: '0.85rem',
                fontWeight: '500'
              }}>
                {post.categoria}
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                {post.fecha}
              </span>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>{post.titulo}</h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
              Por <strong>{post.autor}</strong>
            </p>
            <p style={{ marginBottom: '1.5rem' }}>{post.resumen}</p>
            <Link href={`/blog/${post.id}`} style={{ 
              color: 'var(--color-primary)',
              fontWeight: '500',
              textDecoration: 'none'
            }}>
              Leer más →
            </Link>
          </Card>
        ))}
      </div>

      <section style={{ 
        backgroundColor: 'var(--color-bg-secondary)', 
        padding: '3rem 2rem',
        borderRadius: '12px',
        textAlign: 'center'
      }}>
        <h2 style={{ marginTop: 0 }}>¿Quieres recibir nuestras actualizaciones?</h2>
        <p style={{ marginBottom: '2rem' }}>
          Suscríbete a nuestro boletín para recibir los últimos artículos y noticias
        </p>
        <div style={{ maxWidth: '400px', margin: '0 auto', display: 'flex', gap: '1rem' }}>
          <input
            type="email"
            placeholder="Tu correo electrónico"
            style={{
              flex: 1,
              padding: '0.75rem',
              borderRadius: '4px',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-bg-primary)',
              color: 'var(--color-text-primary)',
            }}
          />
          <button style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '500',
            transition: 'background-color 0.3s ease'
          }}>
            Suscribirse
          </button>
        </div>
      </section>
    </div>
  );
}
