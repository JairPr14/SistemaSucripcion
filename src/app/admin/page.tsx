'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import '@/styles/admin.css';

type AdminTab = 'dashboard' | 'orders';
type OrderStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

const CATEGORIES: Record<string, { label: string; color: string; icon: string }> = {
  'GAME_KEY': { label: 'Key de Juego', color: '#22c55e', icon: '🎮' },
  'game-key': { label: 'Key de Juego', color: '#22c55e', icon: '🎮' },
  'keys': { label: 'Key de Juego', color: '#22c55e', icon: '🎮' },
  'OFFLINE_ACCOUNT': { label: 'Cuenta Offline', color: '#3b82f6', icon: '👤' },
  'offline-account': { label: 'Cuenta Offline', color: '#3b82f6', icon: '👤' },
  'cuentas-offline': { label: 'Cuenta Offline', color: '#3b82f6', icon: '👤' },
  'TECH_SERVICE': { label: 'Servicio Técnico', color: '#f59e0b', icon: '🔧' },
  'tech-service': { label: 'Servicio Técnico', color: '#f59e0b', icon: '🔧' },
  'servicios': { label: 'Servicio Técnico', color: '#f59e0b', icon: '🔧' },
};

// Estado del formulario de entrega
interface DeliveryFormState {
  orderId: string;
  itemId: string;
  category: string;
  // Para keys
  deliveredKey: string;
  // Para cuentas offline
  deliveredAccountEmail: string;
  deliveredAccountPassword: string;
  // Para servicios
  appointmentDate: string;
  appointmentTime: string;
  appointmentPhone: string;
}

const initialDeliveryForm: DeliveryFormState = {
  orderId: '',
  itemId: '',
  category: '',
  deliveredKey: '',
  deliveredAccountEmail: '',
  deliveredAccountPassword: '',
  appointmentDate: '',
  appointmentTime: '',
  appointmentPhone: '',
};

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  totalUsers: number;
  totalProducts: number;
  totalRevenue: number;
}

// Interface para Order que viene de la API
interface OrderItem {
  id: string;
  productId: string;
  productName?: string;
  name?: string;
  productPrice?: number;
  price?: number;
  quantity: number;
  category: string;
  image?: string;
  isDelivered: boolean;
  deliveredKey?: string;
  deliveredAccountEmail?: string;
  deliveredAccountPassword?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  appointmentPhone?: string;
}

interface Order {
  id: string;
  orderNumber?: string;
  status: string;
  total: number;
  createdAt: string;
  paymentMethod: string;
  paymentProof?: string;
  user?: {
    name: string;
    email: string;
  };
  items: OrderItem[];
}

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin } = useAuth();
  
  // Ref para controlar que solo se cargue una vez
  const hasLoadedRef = useRef(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  
  // Estado para formulario de entrega
  const [deliveryForm, setDeliveryForm] = useState<DeliveryFormState>(initialDeliveryForm);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [deliveryMessage, setDeliveryMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Funciones para cargar datos directamente (sin contexto)
  const loadStats = async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        method: 'GET',
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Error cargando estadísticas:', err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await fetch('/api/admin/orders', {
        method: 'GET',
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Error cargando pedidos:', err);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (data.success) {
        await loadOrders();
        await loadStats();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error actualizando estado:', err);
      return false;
    }
  };

  const handleUpdateItemDelivery = async (
    orderId: string,
    itemId: string,
    deliveryData: Record<string, string | undefined>
  ): Promise<boolean> => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ itemId, deliveryData }),
      });
      const data = await response.json();
      if (data.success) {
        await loadOrders();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error actualizando entrega:', err);
      return false;
    }
  };

  // Verificar autenticación y permisos de admin
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login?redirect=admin');
    } else if (isAuthenticated && !isAdmin) {
      router.push('/');
    }
  }, [isAuthenticated, isAdmin, router]);

  // Cargar datos UNA SOLA VEZ cuando el componente monta y el usuario es admin
  useEffect(() => {
    if (isAuthenticated && isAdmin && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadStats();
      loadOrders();
    }
  }, [isAuthenticated, isAdmin]);

  // Funciones auxiliares
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'PENDING': '#f59e0b',
      'PROCESSING': '#3b82f6',
      'COMPLETED': '#10b981',
      'CANCELLED': '#ef4444',
      'pending': '#f59e0b',
      'processing': '#3b82f6',
      'completed': '#10b981',
      'cancelled': '#ef4444',
    };
    return colors[status] || '#6b7280';
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      'PENDING': 'Pendiente',
      'PROCESSING': 'Procesando',
      'COMPLETED': 'Completado',
      'CANCELLED': 'Cancelado',
      'pending': 'Pendiente',
      'processing': 'Procesando',
      'completed': 'Completado',
      'cancelled': 'Cancelado',
    };
    return texts[status] || status;
  };

  const getCategoryInfo = (category: string) => {
    return CATEGORIES[category] || { label: category, color: '#6b7280', icon: '📦' };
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

  // Cambiar estado de orden
  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    const success = await handleUpdateOrderStatus(orderId, newStatus);
    if (!success) {
      console.error('Error al cambiar estado');
    }
  };

  // Abrir modal de entrega
  const openDeliveryModal = (orderId: string, itemId: string, category: string) => {
    setDeliveryForm({
      ...initialDeliveryForm,
      orderId,
      itemId,
      category,
    });
    setShowDeliveryModal(true);
    setDeliveryMessage(null);
  };

  // Procesar entrega
  const handleDelivery = async () => {
    setDeliveryLoading(true);
    setDeliveryMessage(null);

    const deliveryData: {
      deliveredKey?: string;
      deliveredAccountEmail?: string;
      deliveredAccountPassword?: string;
      appointmentDate?: string;
      appointmentTime?: string;
      appointmentPhone?: string;
    } = {};

    // Según la categoría, preparar los datos
    const cat = deliveryForm.category.toUpperCase();
    if (cat === 'GAME_KEY' || deliveryForm.category === 'keys' || deliveryForm.category === 'game-key') {
      if (!deliveryForm.deliveredKey.trim()) {
        setDeliveryMessage({ type: 'error', text: 'Ingresa la key del juego' });
        setDeliveryLoading(false);
        return;
      }
      deliveryData.deliveredKey = deliveryForm.deliveredKey.trim();
    } else if (cat === 'OFFLINE_ACCOUNT' || deliveryForm.category === 'cuentas-offline' || deliveryForm.category === 'offline-account') {
      if (!deliveryForm.deliveredAccountEmail.trim() || !deliveryForm.deliveredAccountPassword.trim()) {
        setDeliveryMessage({ type: 'error', text: 'Ingresa email y contraseña de la cuenta' });
        setDeliveryLoading(false);
        return;
      }
      deliveryData.deliveredAccountEmail = deliveryForm.deliveredAccountEmail.trim();
      deliveryData.deliveredAccountPassword = deliveryForm.deliveredAccountPassword.trim();
    } else if (cat === 'TECH_SERVICE' || deliveryForm.category === 'servicios' || deliveryForm.category === 'tech-service') {
      if (!deliveryForm.appointmentDate || !deliveryForm.appointmentTime) {
        setDeliveryMessage({ type: 'error', text: 'Ingresa fecha y hora de la cita' });
        setDeliveryLoading(false);
        return;
      }
      deliveryData.appointmentDate = deliveryForm.appointmentDate;
      deliveryData.appointmentTime = deliveryForm.appointmentTime;
      if (deliveryForm.appointmentPhone) {
        deliveryData.appointmentPhone = deliveryForm.appointmentPhone;
      }
    }

    const success = await handleUpdateItemDelivery(
      deliveryForm.orderId,
      deliveryForm.itemId,
      deliveryData
    );

    if (success) {
      setDeliveryMessage({ type: 'success', text: '¡Entrega registrada exitosamente!' });
      setTimeout(() => {
        setShowDeliveryModal(false);
        setDeliveryForm(initialDeliveryForm);
      }, 1500);
    } else {
      setDeliveryMessage({ type: 'error', text: 'Error al registrar la entrega' });
    }

    setDeliveryLoading(false);
  };

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Verificando permisos...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-content">
          <h1>🛠️ Panel de Administración</h1>
          <p>Bienvenido, {user?.name}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📦 Pedidos
          {orders.filter(o => o.status === 'PENDING' || o.status === 'pending').length > 0 && (
            <span className="tab-badge">{orders.filter(o => o.status === 'PENDING' || o.status === 'pending').length}</span>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="admin-content">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-section">
            <h2>Resumen General</h2>
            
            {isLoadingStats ? (
              <div className="loading-stats">Cargando estadísticas...</div>
            ) : stats ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">📦</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.totalOrders}</span>
                    <span className="stat-label">Total Pedidos</span>
                  </div>
                </div>
                <div className="stat-card pending">
                  <span className="stat-icon">⏳</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.pendingOrders}</span>
                    <span className="stat-label">Pendientes</span>
                  </div>
                </div>
                <div className="stat-card processing">
                  <span className="stat-icon">🔄</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.processingOrders}</span>
                    <span className="stat-label">Procesando</span>
                  </div>
                </div>
                <div className="stat-card completed">
                  <span className="stat-icon">✅</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.completedOrders}</span>
                    <span className="stat-label">Completados</span>
                  </div>
                </div>
                <div className="stat-card users">
                  <span className="stat-icon">👥</span>
                  <div className="stat-info">
                    <span className="stat-value">{stats.totalUsers}</span>
                    <span className="stat-label">Usuarios</span>
                  </div>
                </div>
                <div className="stat-card revenue">
                  <span className="stat-icon">💰</span>
                  <div className="stat-info">
                    <span className="stat-value">S/ {stats.totalRevenue.toFixed(2)}</span>
                    <span className="stat-label">Ingresos</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="no-stats">No se pudieron cargar las estadísticas</div>
            )}

            {/* Pedidos pendientes */}
            <div className="pending-orders-section">
              <h3>⏳ Pedidos Pendientes</h3>
              {orders.filter(o => o.status === 'PENDING' || o.status === 'pending').length === 0 ? (
                <p className="no-pending">No hay pedidos pendientes</p>
              ) : (
                <div className="pending-list">
                  {orders.filter(o => o.status === 'PENDING' || o.status === 'pending').slice(0, 5).map(order => (
                    <div key={order.id} className="pending-item">
                      <div className="pending-info">
                        <span className="pending-id">{order.orderNumber || order.id}</span>
                        <span className="pending-user">{order.user?.name || 'Usuario'}</span>
                        <span className="pending-total">S/ {order.total.toFixed(2)}</span>
                      </div>
                      <button 
                        className="view-btn"
                        onClick={() => {
                          setActiveTab('orders');
                          setSelectedOrder(order.id);
                        }}
                      >
                        Ver
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders */}
        {activeTab === 'orders' && (
          <div className="orders-section">
            <h2>Gestión de Pedidos</h2>
            
            {orders.length === 0 ? (
              <div className="no-orders">
                <span className="no-orders-icon">📦</span>
                <p>No hay pedidos registrados</p>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map(order => {
                  const isExpanded = selectedOrder === order.id;
                  
                  return (
                    <div key={order.id} className={`order-card ${isExpanded ? 'expanded' : ''}`}>
                      <div 
                        className="order-header"
                        onClick={() => setSelectedOrder(isExpanded ? null : order.id)}
                      >
                        <div className="order-main-info">
                          <span className="order-id">{order.orderNumber || order.id}</span>
                          <span className="order-date">{formatDate(order.createdAt)}</span>
                        </div>
                        <div className="order-user-info">
                          <span className="user-name">{order.user?.name || 'Usuario'}</span>
                          <span className="user-email">{order.user?.email || ''}</span>
                        </div>
                        <div className="order-quick-info">
                          <span className="order-total">S/ {order.total.toFixed(2)}</span>
                          <span 
                            className="order-status"
                            style={{ backgroundColor: getStatusColor(order.status) }}
                          >
                            {getStatusText(order.status)}
                          </span>
                        </div>
                        <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
                      </div>

                      {isExpanded && (
                        <div className="order-details">
                          {/* Cambiar estado */}
                          <div className="status-control">
                            <span className="control-label">Cambiar estado:</span>
                            <div className="status-buttons">
                              {(['PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED'] as OrderStatus[]).map(status => (
                                <button
                                  key={status}
                                  className={`status-btn ${order.status === status || order.status === status.toLowerCase() ? 'active' : ''}`}
                                  style={{ 
                                    '--btn-color': getStatusColor(status),
                                  } as React.CSSProperties}
                                  onClick={() => handleStatusChange(order.id, status)}
                                  disabled={order.status === status || order.status === status.toLowerCase()}
                                >
                                  {getStatusText(status)}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Items del pedido */}
                          <div className="order-items">
                            <h4>Productos a entregar:</h4>
                            {order.items.map((item) => {
                              const categoryInfo = getCategoryInfo(item.category);
                              const itemName = item.productName || item.name || 'Producto';
                              const itemPrice = item.productPrice || item.price || 0;
                              
                              return (
                                <div key={item.id} className={`item-card ${item.isDelivered ? 'delivered' : ''}`}>
                                  <div className="item-header">
                                    <span className="item-icon">{categoryInfo.icon}</span>
                                    <div className="item-info">
                                      <span className="item-name">{itemName}</span>
                                      <span className="item-category">{categoryInfo.label}</span>
                                    </div>
                                    <span className="item-qty">x{item.quantity}</span>
                                    <span className="item-price">S/ {(itemPrice * item.quantity).toFixed(2)}</span>
                                  </div>

                                  {item.isDelivered ? (
                                    <div className="delivery-done">
                                      <span className="done-icon">✅</span>
                                      <span>Entregado</span>
                                      {item.deliveredKey && (
                                        <span className="delivered-data">Key: {item.deliveredKey}</span>
                                      )}
                                      {item.deliveredAccountEmail && (
                                        <span className="delivered-data">Cuenta: {item.deliveredAccountEmail}</span>
                                      )}
                                      {item.appointmentDate && (
                                        <span className="delivered-data">Cita: {item.appointmentDate} {item.appointmentTime}</span>
                                      )}
                                    </div>
                                  ) : (
                                    <button
                                      className="deliver-btn"
                                      onClick={() => openDeliveryModal(order.id, item.id, item.category)}
                                    >
                                      📤 Registrar Entrega
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Info de pago */}
                          <div className="payment-info">
                            <span className="payment-method">
                              Pago: {order.paymentMethod === 'card' && '💳 Tarjeta'}
                              {order.paymentMethod === 'paypal' && '🅿️ PayPal'}
                              {order.paymentMethod === 'yape' && '📱 Yape'}
                              {order.paymentMethod === 'plin' && '📲 Plin'}
                            </span>
                            {order.paymentProof && (
                              <span className="payment-proof">Comprobante: {order.paymentProof}</span>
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
      </div>

      {/* Modal de entrega */}
      {showDeliveryModal && (
        <div className="modal-overlay" onClick={() => setShowDeliveryModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {getCategoryInfo(deliveryForm.category).icon} Registrar Entrega - {getCategoryInfo(deliveryForm.category).label}
              </h3>
              <button className="close-btn" onClick={() => setShowDeliveryModal(false)}>✕</button>
            </div>

            {deliveryMessage && (
              <div className={`delivery-message ${deliveryMessage.type}`}>
                {deliveryMessage.text}
              </div>
            )}

            <div className="modal-body">
              {/* Form para Keys */}
              {(deliveryForm.category === 'GAME_KEY' || deliveryForm.category === 'keys' || deliveryForm.category === 'game-key') && (
                <div className="form-group">
                  <label>🔑 Código de Activación / Key</label>
                  <input
                    type="text"
                    value={deliveryForm.deliveredKey}
                    onChange={e => setDeliveryForm({ ...deliveryForm, deliveredKey: e.target.value })}
                    placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
                  />
                </div>
              )}

              {/* Form para Cuentas */}
              {(deliveryForm.category === 'OFFLINE_ACCOUNT' || deliveryForm.category === 'cuentas-offline' || deliveryForm.category === 'offline-account') && (
                <>
                  <div className="form-group">
                    <label>📧 Email de la cuenta</label>
                    <input
                      type="email"
                      value={deliveryForm.deliveredAccountEmail}
                      onChange={e => setDeliveryForm({ ...deliveryForm, deliveredAccountEmail: e.target.value })}
                      placeholder="usuario@ejemplo.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>🔐 Contraseña</label>
                    <input
                      type="text"
                      value={deliveryForm.deliveredAccountPassword}
                      onChange={e => setDeliveryForm({ ...deliveryForm, deliveredAccountPassword: e.target.value })}
                      placeholder="contraseña de la cuenta"
                    />
                  </div>
                </>
              )}

              {/* Form para Servicios */}
              {(deliveryForm.category === 'TECH_SERVICE' || deliveryForm.category === 'servicios' || deliveryForm.category === 'tech-service') && (
                <>
                  <div className="form-group">
                    <label>📅 Fecha de la cita</label>
                    <input
                      type="date"
                      value={deliveryForm.appointmentDate}
                      onChange={e => setDeliveryForm({ ...deliveryForm, appointmentDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>⏰ Hora de la cita</label>
                    <input
                      type="time"
                      value={deliveryForm.appointmentTime}
                      onChange={e => setDeliveryForm({ ...deliveryForm, appointmentTime: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>📞 Teléfono de contacto</label>
                    <input
                      type="tel"
                      value={deliveryForm.appointmentPhone}
                      onChange={e => setDeliveryForm({ ...deliveryForm, appointmentPhone: e.target.value })}
                      placeholder="999 888 777"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer">
              <button 
                className="cancel-btn" 
                onClick={() => setShowDeliveryModal(false)}
                disabled={deliveryLoading}
              >
                Cancelar
              </button>
              <button 
                className="submit-btn"
                onClick={handleDelivery}
                disabled={deliveryLoading}
              >
                {deliveryLoading ? 'Procesando...' : '✅ Confirmar Entrega'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
