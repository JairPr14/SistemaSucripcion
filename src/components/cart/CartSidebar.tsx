'use client';

import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES } from '@/types';
import Link from 'next/link';
import '@/styles/cart.css';

export default function CartSidebar() {
  const { items, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      // Redirigir a login si no está autenticado
      setIsCartOpen(false);
      window.location.href = '/login?redirect=checkout';
      return;
    }
    // Ir a checkout
    setIsCartOpen(false);
    window.location.href = '/checkout';
  };

  return (
    <>
      {/* Overlay */}
      <div className="cart-overlay" onClick={() => setIsCartOpen(false)} />
      
      {/* Sidebar */}
      <aside className="cart-sidebar">
        <header className="cart-header">
          <h2>🛒 Tu Carrito</h2>
          <button className="close-btn" onClick={() => setIsCartOpen(false)}>
            ✕
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="empty-icon">🛒</span>
            <p>Tu carrito está vacío</p>
            <button className="continue-btn" onClick={() => setIsCartOpen(false)}>
              Seguir comprando
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map(item => {
                const category = CATEGORIES[item.product.category];
                return (
                  <div 
                    key={item.product.id} 
                    className="cart-item"
                    style={{ '--item-color': category.color } as React.CSSProperties}
                  >
                    <div className="item-image">
                      <span>{category.icon}</span>
                    </div>
                    <div className="item-details">
                      <h4>{item.product.name}</h4>
                      <span className="item-category">{category.label}</span>
                      <div className="item-quantity">
                        <button 
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="qty-btn"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="qty-btn"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="item-price">
                      <span className="price">${(item.product.price * item.quantity).toFixed(2)}</span>
                      <button 
                        className="remove-btn"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <footer className="cart-footer">
              <div className="cart-total">
                <span>Total:</span>
                <span className="total-amount">${getCartTotal().toFixed(2)}</span>
              </div>
              
              <button className="checkout-btn" onClick={handleCheckout}>
                {isAuthenticated ? 'Proceder al pago' : 'Iniciar sesión para pagar'}
              </button>
              
              <button className="clear-btn" onClick={clearCart}>
                Vaciar carrito
              </button>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
