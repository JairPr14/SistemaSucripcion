'use client';

import { useState, useMemo } from 'react';
import ProductCard from '@/components/products/ProductCard';
import { products } from '@/data/products';
import { CATEGORIES, ProductCategory } from '@/types';
import '@/styles/productos.css';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'name';
type FilterType = 'all' | ProductCategory;

export default function Productos() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);

  // Filtrar y ordenar productos
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filtrar por categoría
    if (activeFilter !== 'all') {
      result = result.filter(p => p.category === activeFilter);
    }

    // Filtrar por búsqueda
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Filtrar por rango de precio
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Ordenar
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
    }

    return result;
  }, [activeFilter, sortBy, searchQuery, priceRange]);

  // Contar productos por categoría
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    Object.keys(CATEGORIES).forEach(cat => {
      counts[cat] = products.filter(p => p.category === cat).length;
    });
    return counts;
  }, []);

  return (
    <div className="productos-page">
      {/* Hero */}
      <section className="productos-hero">
        <h1>🛍️ Catálogo de Productos</h1>
        <p>Encuentra keys de juegos, cuentas offline y servicios técnicos al mejor precio</p>
        
        {/* Barra de búsqueda */}
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar productos, juegos, servicios..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>
      </section>

      <div className="productos-layout">
        {/* Sidebar de filtros */}
        <aside className="productos-sidebar">
          <div className="filter-section">
            <h3>📦 Categorías</h3>
            <div className="category-filters">
              <button
                className={`category-filter ${activeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setActiveFilter('all')}
              >
                <span className="filter-icon">🏠</span>
                <span className="filter-name">Todos</span>
                <span className="filter-count">{categoryCounts.all}</span>
              </button>
              {Object.entries(CATEGORIES).map(([key, category]) => (
                <button
                  key={key}
                  className={`category-filter ${activeFilter === key ? 'active' : ''}`}
                  onClick={() => setActiveFilter(key as ProductCategory)}
                  style={{ '--filter-color': category.color } as React.CSSProperties}
                >
                  <span className="filter-icon">{category.icon}</span>
                  <span className="filter-name">{category.label}</span>
                  <span className="filter-count">{categoryCounts[key]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h3>💰 Rango de Precio</h3>
            <div className="price-range">
              <div className="price-inputs">
                <div className="price-input">
                  <label>Min</label>
                  <input
                    type="number"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                    min={0}
                    max={priceRange[1]}
                  />
                </div>
                <span className="price-separator">—</span>
                <div className="price-input">
                  <label>Max</label>
                  <input
                    type="number"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                    min={priceRange[0]}
                  />
                </div>
              </div>
              <input
                type="range"
                className="price-slider"
                min={0}
                max={100}
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
              />
            </div>
          </div>

          <div className="filter-section">
            <h3>⭐ Valoración</h3>
            <div className="rating-filters">
              {[5, 4, 3, 2].map(rating => (
                <button key={rating} className="rating-filter">
                  <span className="stars">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>
                  <span className="rating-text">{rating}+ estrellas</span>
                </button>
              ))}
            </div>
          </div>

          <button className="reset-filters" onClick={() => {
            setActiveFilter('all');
            setSearchQuery('');
            setPriceRange([0, 100]);
            setSortBy('featured');
          }}>
            🔄 Limpiar filtros
          </button>
        </aside>

        {/* Contenido principal */}
        <main className="productos-main">
          {/* Toolbar */}
          <div className="productos-toolbar">
            <div className="results-info">
              <span className="results-count">{filteredProducts.length} productos</span>
              {activeFilter !== 'all' && (
                <span className="active-filter-tag">
                  {CATEGORIES[activeFilter].icon} {CATEGORIES[activeFilter].label}
                  <button onClick={() => setActiveFilter('all')}>✕</button>
                </span>
              )}
              {searchQuery && (
                <span className="active-filter-tag">
                  🔍 "{searchQuery}"
                  <button onClick={() => setSearchQuery('')}>✕</button>
                </span>
              )}
            </div>
            
            <div className="sort-options">
              <label>Ordenar por:</label>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="featured">Destacados</option>
                <option value="price-asc">Precio: Menor a Mayor</option>
                <option value="price-desc">Precio: Mayor a Menor</option>
                <option value="rating">Mejor valorados</option>
                <option value="name">Nombre A-Z</option>
              </select>
            </div>
          </div>

          {/* Grid de productos */}
          {filteredProducts.length > 0 ? (
            <div className="productos-grid">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <span className="no-results-icon">😕</span>
              <h3>No se encontraron productos</h3>
              <p>Intenta ajustar los filtros o buscar con otros términos</p>
              <button 
                className="reset-btn"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                  setPriceRange([0, 100]);
                }}
              >
                Ver todos los productos
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
