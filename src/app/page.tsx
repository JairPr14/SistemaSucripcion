'use client';

import Card from '@/components/common/Card';
import Button from '@/components/common/Button';

export default function Home() {
  return (
    <div className="container" style={{ padding: '2rem' }}>
      {/* Hero Section */}
      <section style={{ textAlign: 'center', marginBottom: '4rem', paddingTop: '3rem' }}>
        <h1>Bienvenido a MyApp</h1>
        <p style={{ fontSize: '1.125rem', marginBottom: '2rem' }}>
          Una aplicación moderna construida con Next.js, TypeScript y componentes reutilizables
        </p>
        <Button onClick={() => window.location.href = '/productos'}>
          Ver Productos
        </Button>
      </section>

      {/* Features Section */}
      <section style={{ marginBottom: '4rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Características</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <Card
            title="⚡ Rápido"
            description="Construcción moderna con Next.js 14 para máximo desempeño y velocidad de carga"
          />
          <Card
            title="🎨 Tema Dinámico"
            description="Cambia entre modo claro y oscuro con un click. Tu preferencia se guarda automáticamente"
          />
          <Card
            title="📱 Responsivo"
            description="Diseño completamente responsivo que se adapta a cualquier dispositivo"
          />
          <Card
            title="🔧 Componentes Reutilizables"
            description="Componentes modulares y bien organizados para fácil mantenimiento"
          />
          <Card
            title="🎯 TypeScript"
            description="Código tipado para mayor seguridad y mejor experiencia de desarrollo"
          />
          <Card
            title="🌈 CSS Modular"
            description="CSS organizado por secciones para mejor mantenibilidad"
          />
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ 
        backgroundColor: 'var(--color-bg-secondary)', 
        padding: '3rem 2rem',
        borderRadius: '12px',
        textAlign: 'center',
        marginBottom: '3rem'
      }}>
        <h2>¿Listo para comenzar?</h2>
        <p style={{ marginBottom: '2rem' }}>
          Explora nuestros productos y descubre lo que podemos ofrecerte
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button onClick={() => window.location.href = '/productos'}>
            Ver Catálogo
          </Button>
          <Button 
            variant="outline"
            onClick={() => window.location.href = '/blog'}
          >
            Leer Blog
          </Button>
        </div>
      </section>
    </div>
  );
}
