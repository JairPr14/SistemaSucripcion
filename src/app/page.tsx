'use client';

import { useState } from 'react';
import ProductCard from '@/components/products/ProductCard';
import { products, getFeaturedProducts } from '@/data/products';
import { CATEGORIES, ProductCategory } from '@/types';
import '@/styles/home.css';

type FilterType = 'all' | ProductCategory;

export default function Home() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const featuredProducts = getFeaturedProducts();
  
  const filteredProducts = activeFilter === 'all' 
    ? products 
    : products.filter(p => p.category === activeFilter);

  const filters: { key: FilterType; label: string; icon: string }[] = [
    { key: 'all', label: 'Todos', icon: '🏠' },
    { key: 'game-key', label: 'Keys de Juegos', icon: '🔑' },
    { key: 'offline-account', label: 'Cuentas Offline', icon: '👤' },
    { key: 'tech-service', label: 'Servicios Técnicos', icon: '🔧' },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-badge">🎮 Tu tienda de confianza</span>
          <h1 className="hero-title">
            Keys, Cuentas y <span className="gradient-text">Servicios</span> para Gamers
          </h1>
          <p className="hero-description">
            Encuentra las mejores ofertas en keys de juegos, cuentas offline y servicios técnicos profesionales. 
            Precios increíbles, entrega instantánea.
          </p>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-value">500+</span>
              <span className="stat-label">Productos</span>
            </div>
            <div className="stat">
              <span className="stat-value">10K+</span>
              <span className="stat-label">Clientes</span>
            </div>
            <div className="stat">
              <span className="stat-value">24/7</span>
              <span className="stat-label">Soporte</span>
            </div>
          </div>
        </div>
        <div className="hero-decoration">
          <div className="floating-card card-1">🎮</div>
          <div className="floating-card card-2">🔑</div>
          <div className="floating-card card-3">💻</div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="section-header">
          <h2>🔥 Productos Destacados</h2>
          <p>Las mejores ofertas seleccionadas para ti</p>
        </div>
        <div className="products-grid featured-grid">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="section-header">
          <h2>📦 Nuestras Categorías</h2>
          <p>Explora todo lo que tenemos para ofrecerte</p>
        </div>
        <div className="categories-grid">
          {Object.entries(CATEGORIES).map(([key, category]) => (
            <button
              key={key}
              className="category-card"
              style={{ '--cat-color': category.color } as React.CSSProperties}
              onClick={() => setActiveFilter(key as ProductCategory)}
            >
              <span className="category-icon">{category.icon}</span>
              <h3>{category.label}</h3>
              <span className="category-count">
                {products.filter(p => p.category === key).length} productos
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* All Products */}
      <section className="products-section">
        <div className="section-header">
          <h2>🛍️ Todos los Productos</h2>
          <p>Encuentra exactamente lo que necesitas</p>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          {filters.map(filter => (
            <button
              key={filter.key}
              className={`filter-btn ${activeFilter === filter.key ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter.key)}
            >
              <span>{filter.icon}</span>
              <span>{filter.label}</span>
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="products-grid">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="no-products">
            <span>😕</span>
            <p>No hay productos en esta categoría</p>
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>¿Necesitas ayuda con tu PC?</h2>
          <p>Nuestro equipo técnico está listo para ayudarte. Formateos, limpieza, diagnósticos y más.</p>
          <button 
            className="cta-btn"
            onClick={() => setActiveFilter('tech-service')}
          >
            Ver Servicios Técnicos
          </button>
        </div>
      </section>
    </div>
  );
}
