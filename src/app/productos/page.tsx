'use client';

import Card from '@/components/common/Card';
import Button from '@/components/common/Button';

export default function Productos() {
  const productos = [
    {
      id: 1,
      nombre: 'Producto Premium',
      precio: '$99.99',
      descripcion: 'Acceso completo a todas las características premium con soporte prioritario',
      features: ['Feature 1', 'Feature 2', 'Feature 3']
    },
    {
      id: 2,
      nombre: 'Producto Pro',
      precio: '$49.99',
      descripcion: 'Plan profesional con características avanzadas para desarrolladores',
      features: ['Feature 1', 'Feature 2']
    },
    {
      id: 3,
      nombre: 'Producto Básico',
      precio: '$19.99',
      descripcion: 'Plan básico perfecto para comenzar con nuestros servicios',
      features: ['Feature 1']
    },
  ];

  return (
    <div className="container" style={{ padding: '2rem' }}>
      <section style={{ marginBottom: '3rem', paddingTop: '2rem' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '1rem' }}>Nuestros Productos</h1>
        <p style={{ textAlign: 'center', marginBottom: '3rem' }}>
          Elige el plan perfecto para tus necesidades
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        {productos.map((producto) => (
          <Card key={producto.id} title={producto.nombre}>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--color-primary)' }}>
              {producto.precio}
            </p>
            <p style={{ marginBottom: '1.5rem' }}>{producto.descripcion}</p>
            <ul style={{ marginBottom: '1.5rem', paddingLeft: '1.5rem' }}>
              {producto.features.map((feature, index) => (
                <li key={index} style={{ marginBottom: '0.5rem' }}>✓ {feature}</li>
              ))}
            </ul>
            <Button className="w-full">
              Seleccionar Plan
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
