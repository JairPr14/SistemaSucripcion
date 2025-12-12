'use client';

import Card from '@/components/common/Card';

export default function AcercaDe() {
  return (
    <div className="container" style={{ padding: '2rem' }}>
      <section style={{ marginBottom: '3rem', paddingTop: '2rem' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '3rem' }}>Acerca de Nosotros</h1>
      </section>

      <div style={{ maxWidth: '800px', margin: '0 auto', marginBottom: '3rem' }}>
        <Card>
          <h2 style={{ marginTop: 0 }}>Nuestra Misión</h2>
          <p>
            En Cejack, nos dedicamos a crear soluciones tecnológicas innovadoras que simplifican la vida
            de nuestros usuarios. Creemos que la tecnología debe ser accesible, intuitiva y potente.
          </p>

          <h2>Nuestra Historia</h2>
          <p>
            Fundada en 2024, MyApp comenzó como una pequeña idea para resolver un problema específico.
            Hoy en día, servimos a miles de usuarios en todo el mundo que confían en nuestras soluciones.
          </p>

          <h2>Nuestros Valores</h2>
          <ul style={{ paddingLeft: '1.5rem' }}>
            <li><strong>Innovación:</strong> Siempre buscamos nuevas formas de mejorar</li>
            <li><strong>Transparencia:</strong> Somos honestos con nuestros usuarios y equipo</li>
            <li><strong>Calidad:</strong> No comprometeremos la calidad por velocidad</li>
            <li><strong>Comunidad:</strong> Valoramos el feedback de nuestros usuarios</li>
          </ul>

          <h2>Nuestro Equipo</h2>
          <p>
            Nuestro equipo está formado por desarrolladores, diseñadores y emprendedores
            apasionados que trabajan cada día para ofrecerte el mejor servicio posible.
          </p>
        </Card>
      </div>

      <section style={{ 
        backgroundColor: 'var(--color-bg-secondary)', 
        padding: '3rem 2rem',
        borderRadius: '12px',
        marginBottom: '3rem'
      }}>
        <h2 style={{ textAlign: 'center', marginTop: 0 }}>¿Por qué elegirnos?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
          <Card title="Experiencia" description="Más de 10 años de experiencia en el sector tecnológico" />
          <Card title="Confianza" description="Confían en nosotros miles de usuarios en todo el mundo" />
          <Card title="Soporte 24/7" description="Equipo de soporte disponible para ayudarte en cualquier momento" />
          <Card title="Innovación Constante" description="Actualizamos y mejoramos nuestros productos regularmente" />
        </div>
      </section>
    </div>
  );
}
