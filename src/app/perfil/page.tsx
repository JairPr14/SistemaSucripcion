'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import '@/styles/perfil.css';

type ProfileTab = 'pedidos' | 'perfil';
type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

const CATEGORIES: Record<string, { label: string; color: string; icon: string }> = {
  'keys': { label: 'Key de Juego', color: '#22c55e', icon: '🎮' },
  'game-key': { label: 'Key de Juego', color: '#22c55e', icon: '🎮' },
  'cuentas-offline': { label: 'Cuenta Offline', color: '#3b82f6', icon: '👤' },
  'offline-account': { label: 'Cuenta Offline', color: '#3b82f6', icon: '👤' },
  'servicios': { label: 'Servicio Técnico', color: '#f59e0b', icon: '🔧' },
  'tech-service': { label: 'Servicio Técnico', color: '#f59e0b', icon: '🔧' },
};

export default function ProfilePage() {
  const router = useRouter();
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    orders, 
    loadOrders,
    updateProfile,
    logout 
  } = useAuth();
  
  const [activeTab, setActiveTab] = useState<ProfileTab>('pedidos');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    address: '',
  });
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=perfil');
    }
  }, [isAuthenticated, isLoading, router]);

  // Cargar datos del usuario en el formulario
  useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  // Cargar pedidos al montar
  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    }
  }, [isAuthenticated, loadOrders]);

  // Los pedidos ya vienen filtrados por usuario del backend
  const userOrders = orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Guardar perfil
  const handleSaveProfile = async () => {
    const success = await updateProfile(editForm);
    if (success) {
      setSaveMessage({ type: 'success', text: '¡Perfil actualizado correctamente!' });
      setIsEditing(false);
    } else {
      setSaveMessage({ type: 'error', text: 'Error al actualizar el perfil' });
    }
    setTimeout(() => setSaveMessage(null), 3000);
  };

  // Obtener color y texto del estado
  const getStatusInfo = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    switch (normalizedStatus) {
      case 'pending':
        return { color: '#f59e0b', text: 'Pendiente', icon: '⏳' };
      case 'processing':
        return { color: '#3b82f6', text: 'Procesando', icon: '🔄' };
      case 'completed':
        return { color: '#10b981', text: 'Completado', icon: '✅' };
      case 'cancelled':
        return { color: '#ef4444', text: 'Cancelado', icon: '❌' };
      default:
        return { color: '#6b7280', text: status, icon: '📋' };
    }
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Manejar logout
  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  // Obtener categoría info
  const getCategoryInfo = (category: string) => {
    return CATEGORIES[category] || { label: category, color: '#6b7280', icon: '📦' };
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-header-content">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div className="profile-info">
            <h1>{user?.name}</h1>
            <p>{user?.email}</p>
            <span className="member-since">
              Miembro desde {user?.createdAt ? formatDate(user.createdAt).split(',')[0] : 'Hoy'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === 'pedidos' ? 'active' : ''}`}
          onClick={() => setActiveTab('pedidos')}
        >
          📦 Mis Pedidos
          {userOrders.length > 0 && <span className="tab-badge">{userOrders.length}</span>}
        </button>
        <button
          className={`tab-btn ${activeTab === 'perfil' ? 'active' : ''}`}
          onClick={() => setActiveTab('perfil')}
        >
          👤 Mi Perfil
        </button>
      </div>

      {/* Content */}
      <div className="profile-content">
        {/* Tab: Pedidos */}
        {activeTab === 'pedidos' && (
          <div className="orders-section">
            <h2>Historial de Pedidos</h2>
            
            {userOrders.length === 0 ? (
              <div className="empty-orders">
                <span className="empty-icon">📦</span>
                <h3>No tienes pedidos aún</h3>
                <p>Cuando realices una compra, podrás ver tus pedidos aquí.</p>
                <button onClick={() => router.push('/productos')} className="shop-btn">
                  Ir a comprar
                </button>
              </div>
            ) : (
              <div className="orders-list">
                {userOrders.map(order => {
                  const statusInfo = getStatusInfo(order.status);
                  const isExpanded = expandedOrder === order.id;
                  
                  return (
                    <div key={order.id} className="order-card">
                      <div 
                        className="order-header"
                        onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                      >
                        <div className="order-main-info">
                          <span className="order-id">{order.orderNumber || order.id}</span>
                          <span className="order-date">{formatDate(order.createdAt)}</span>
                        </div>
                        <div className="order-quick-info">
                          <span className="order-items-count">
                            {order.items.length} {order.items.length === 1 ? 'producto' : 'productos'}
                          </span>
                          <span className="order-total">S/ {order.total.toFixed(2)}</span>
                          <span 
                            className="order-status"
                            style={{ '--status-color': statusInfo.color } as React.CSSProperties}
                          >
                            {statusInfo.icon} {statusInfo.text}
                          </span>
                        </div>
                        <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
                      </div>
                      
                      {isExpanded && (
                        <div className="order-details">
                          <div className="order-items-list">
                            <h4>Productos</h4>
                            {order.items.map((item, idx) => {
                              const categoryInfo = getCategoryInfo(item.category);
                              const itemPrice = item.price || item.productPrice || 0;
                              return (
                                <div key={idx} className={`order-item ${item.isDelivered ? 'delivered' : ''}`}>
                                  <div className="order-item-main">
                                    <span className="item-icon">{categoryInfo.icon}</span>
                                    <span className="item-name">{item.name}</span>
                                    <span className="item-qty">x{item.quantity}</span>
                                    <span className="item-price">S/ {(itemPrice * item.quantity).toFixed(2)}</span>
                                  </div>
                                  
                                  {/* Mostrar datos de entrega si existen */}
                                  {item.isDelivered && (
                                    <div className="delivery-info-box">
                                      {/* Key de juego */}
                                      {item.deliveredKey && (
                                        <div className="delivery-key">
                                          <span className="delivery-label">🔑 Tu código de activación:</span>
                                          <code className="game-key-code">{item.deliveredKey}</code>
                                          <button 
                                            className="copy-btn"
                                            onClick={() => {
                                              navigator.clipboard.writeText(item.deliveredKey!);
                                              alert('¡Código copiado!');
                                            }}
                                          >
                                            📋 Copiar
                                          </button>
                                        </div>
                                      )}
                                      
                                      {/* Cuenta offline */}
                                      {item.deliveredAccountEmail && (
                                        <div className="delivery-account">
                                          <span className="delivery-label">👤 Datos de tu cuenta:</span>
                                          <div className="account-credentials">
                                            <div>
                                              <strong>Usuario:</strong> {item.deliveredAccountEmail}
                                            </div>
                                            <div>
                                              <strong>Contraseña:</strong> {item.deliveredAccountPassword}
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                      
                                      {/* Cita de servicio */}
                                      {item.appointmentDate && (
                                        <div className="delivery-appointment">
                                          <span className="delivery-label">📅 Tu cita programada:</span>
                                          <div className="appointment-info">
                                            <div>
                                              <strong>Fecha:</strong> {item.appointmentDate}
                                            </div>
                                            <div>
                                              <strong>Hora:</strong> {item.appointmentTime}
                                            </div>
                                            {item.appointmentPhone && (
                                              <div>
                                                <strong>Contacto:</strong> {item.appointmentPhone}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                  
                                  {!item.isDelivered && order.status !== 'cancelled' && (
                                    <div className="pending-delivery-notice">
                                      <span>⏳ Pendiente de entrega</span>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          
                          <div className="order-summary">
                            <div className="summary-line">
                              <span>Subtotal:</span>
                              <span>S/ {(order.subtotal || order.total).toFixed(2)}</span>
                            </div>
                            {order.discount && order.discount > 0 && (
                              <div className="summary-line discount">
                                <span>Descuento {order.couponCode && `(${order.couponCode})`}:</span>
                                <span>-S/ {order.discount.toFixed(2)}</span>
                              </div>
                            )}
                            <div className="summary-line total">
                              <span>Total:</span>
                              <span>S/ {order.total.toFixed(2)}</span>
                            </div>
                          </div>

                          <div className="order-meta">
                            <div className="meta-item">
                              <span className="meta-label">Método de pago:</span>
                              <span className="meta-value">
                                {order.paymentMethod === 'card' && '💳 Tarjeta'}
                                {order.paymentMethod === 'paypal' && '🅿️ PayPal'}
                                {order.paymentMethod === 'yape' && '📱 Yape'}
                                {order.paymentMethod === 'plin' && '📲 Plin'}
                              </span>
                            </div>
                            {order.paymentProof && (
                              <div className="meta-item">
                                <span className="meta-label">Comprobante:</span>
                                <span className="meta-value proof">{order.paymentProof}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab: Perfil */}
        {activeTab === 'perfil' && (
          <div className="profile-section">
            <div className="profile-card">
              <div className="card-header">
                <h2>Información Personal</h2>
                {!isEditing && (
                  <button className="edit-btn" onClick={() => setIsEditing(true)}>
                    ✏️ Editar
                  </button>
                )}
              </div>

              {saveMessage && (
                <div className={`save-message ${saveMessage.type}`}>
                  {saveMessage.text}
                </div>
              )}

              {isEditing ? (
                <div className="edit-form">
                  <div className="form-group">
                    <label>Nombre completo</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Teléfono</label>
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      placeholder="Ej: 999 888 777"
                    />
                  </div>
                  <div className="form-group">
                    <label>Dirección</label>
                    <textarea
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      placeholder="Tu dirección para servicios a domicilio"
                    />
                  </div>
                  <div className="form-actions">
                    <button className="save-btn" onClick={handleSaveProfile}>
                      💾 Guardar cambios
                    </button>
                    <button className="cancel-btn" onClick={() => {
                      setIsEditing(false);
                      if (user) {
                        setEditForm({
                          name: user.name || '',
                          phone: user.phone || '',
                          address: user.address || '',
                        });
                      }
                    }}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="profile-details">
                  <div className="detail-row">
                    <span className="detail-label">Nombre:</span>
                    <span className="detail-value">{user?.name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{user?.email}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Teléfono:</span>
                    <span className="detail-value">{user?.phone || 'No registrado'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Dirección:</span>
                    <span className="detail-value">{user?.address || 'No registrada'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Sección de seguridad */}
            <div className="profile-card danger-zone">
              <h2>Sesión</h2>
              <p>Cierra tu sesión actual en este dispositivo.</p>
              <button className="logout-btn" onClick={handleLogout}>
                🚪 Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
