'use client';

import { Product, CATEGORIES } from '@/types';
import { useCart } from '@/context/CartContext';
import '@/styles/product-card.css';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isInCart } = useCart();
  const category = CATEGORIES[product.category];
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice!) * 100)
    : 0;

  const inCart = isInCart(product.id);

  const handleAddToCart = () => {
    addToCart(product);
  };

  return (
    <article 
      className="product-card"
      style={{ '--category-color': category.color } as React.CSSProperties}
    >
      {/* Badge de categoría */}
      <span className="product-badge">
        {category.icon} {category.label}
      </span>

      {/* Badge de descuento */}
      {hasDiscount && (
        <span className="discount-badge">-{discountPercent}%</span>
      )}

      {/* Imagen del producto */}
      <div className="product-image">
        <div className="product-image-placeholder">
          <span className="product-icon">{category.icon}</span>
        </div>
        {product.platform && (
          <span className="platform-tag">{product.platform}</span>
        )}
      </div>

      {/* Contenido */}
      <div className="product-content">
        <h3 className="product-title">{product.name}</h3>
        <p className="product-description">{product.description}</p>

        {/* Rating */}
        <div className="product-rating">
          <span className="stars">
            {'★'.repeat(Math.floor(product.rating))}
            {'☆'.repeat(5 - Math.floor(product.rating))}
          </span>
          <span className="rating-value">{product.rating}</span>
        </div>

        {/* Tags */}
        <div className="product-tags">
          {product.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag">#{tag}</span>
          ))}
        </div>

        {/* Precio y botón */}
        <div className="product-footer">
          <div className="product-price">
            <span className="current-price">${product.price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="original-price">${product.originalPrice!.toFixed(2)}</span>
            )}
          </div>
          
          <button
            className={`add-to-cart-btn ${inCart ? 'in-cart' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Agotado' : inCart ? '✓ En carrito' : '+ Agregar'}
          </button>
        </div>
      </div>
    </article>
  );
}
