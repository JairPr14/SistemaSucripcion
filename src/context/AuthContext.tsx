'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

// Tipos para el contexto de autenticación con backend
interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  role: 'CUSTOMER' | 'ADMIN' | 'customer' | 'admin';
  createdAt?: string;
}

interface OrderItem {
  id: string;
  productId?: string;
  productName?: string;
  name?: string;
  productPrice?: number;
  price?: number;
  quantity: number;
  category: string;
  image?: string;
  deliveredKey?: string;
  deliveredAccountEmail?: string;
  deliveredAccountPassword?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  appointmentPhone?: string;
  isDelivered?: boolean;
  deliveredAt?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  items: OrderItem[];
  total: number;
  subtotal?: number;
  discount?: number;
  couponCode?: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  paymentMethod: string;
  paymentProof?: string;
  shippingAddress?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  description?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  error: string | null;
  clearError: () => void;
  // Pedidos
  orders: Order[];
  allOrders: Order[];
  loadOrders: () => Promise<void>;
  loadAllOrders: () => Promise<void>;
  addOrder: (orderData: {
    items: Array<{
      productId: string;
      name: string;
      price: number;
      quantity: number;
      category: string;
      image?: string;
    }>;
    subtotal: number;
    discount: number;
    total: number;
    couponCode?: string;
    paymentMethod: string;
    paymentProof?: string;
    shippingAddress?: string;
    notes?: string;
  }) => Promise<Order | null>;
  getOrderById: (id: string) => Order | undefined;
  updateOrderStatus: (orderId: string, status: string) => Promise<boolean>;
  updateOrderItemDelivery: (orderId: string, itemId: string, deliveryData: {
    deliveredKey?: string;
    deliveredAccountEmail?: string;
    deliveredAccountPassword?: string;
    appointmentDate?: string;
    appointmentTime?: string;
    appointmentPhone?: string;
  }) => Promise<boolean>;
  // Cupones
  validateCoupon: (code: string, cartTotal: number) => Promise<{ valid: boolean; discount: number; coupon?: Coupon; error?: string }>;
  // Admin
  isAdmin: boolean;
  // Stats
  getAdminStats: () => Promise<{
    totalOrders: number;
    pendingOrders: number;
    processingOrders: number;
    completedOrders: number;
    totalUsers: number;
    totalProducts: number;
    totalRevenue: number;
  } | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  // Verificar sesión al cargar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Primero intenta con cookies
        const response = await fetch('/api/auth/me', {
          method: 'GET',
          credentials: 'include',
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.user) {
            setUser(data.user);
            setIsLoading(false);
            return;
          }
        }

        // Si las cookies no funcionan, intenta con localStorage
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('auth-token');
          if (token) {
            const meResponse = await fetch('/api/auth/me', {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });

            if (meResponse.ok) {
              const data = await meResponse.json();
              if (data.success && data.user) {
                setUser(data.user);
              }
            }
          }
        }
      } catch (err) {
        console.error('Error verificando sesión:', err);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login
  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success && data.user) {
        setUser(data.user);
        // Guardar token en localStorage como respaldo
        if (data.token) {
          typeof window !== 'undefined' && localStorage.setItem('auth-token', data.token);
        }
        setIsLoading(false);
        return true;
      }

      setError(data.error || 'Error al iniciar sesión');
      setIsLoading(false);
      return false;
    } catch (err) {
      console.error('Error en login:', err);
      setError('Error de conexión. Intenta de nuevo.');
      setIsLoading(false);
      return false;
    }
  };

  // Register
  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (data.success && data.user) {
        setUser(data.user);
        setIsLoading(false);
        return true;
      }

      setError(data.error || 'Error al registrarse');
      setIsLoading(false);
      return false;
    } catch (err) {
      console.error('Error en registro:', err);
      setError('Error de conexión. Intenta de nuevo.');
      setIsLoading(false);
      return false;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.error('Error en logout:', err);
    } finally {
      setUser(null);
      setOrders([]);
      setAllOrders([]);
    }
  };

  // Update profile
  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    if (!user) return false;

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (data.success && data.user) {
        setUser(data.user);
        setIsLoading(false);
        return true;
      }

      setError(data.error || 'Error al actualizar perfil');
      setIsLoading(false);
      return false;
    } catch (err) {
      console.error('Error actualizando perfil:', err);
      setError('Error de conexión');
      setIsLoading(false);
      return false;
    }
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  // Load user orders
  const loadOrders = useCallback(async () => {
    if (!user) return;

    try {
      const response = await fetch('/api/orders', {
        method: 'GET',
        credentials: 'include',
      });

      const data = await response.json();

      if (data.success) {
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Error cargando pedidos:', err);
    }
  }, [user]);

  // Load all orders (admin)
  const loadAllOrders = useCallback(async () => {
    if (!user || (user.role !== 'admin' && user.role !== 'ADMIN')) return;

    try {
      const response = await fetch('/api/admin/orders', {
        method: 'GET',
        credentials: 'include',
      });

      const data = await response.json();

      if (data.success) {
        setAllOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Error cargando todos los pedidos:', err);
    }
  }, [user]);

  // Add order
  const addOrder = async (orderData: {
    items: Array<{
      productId: string;
      name: string;
      price: number;
      quantity: number;
      category: string;
      image?: string;
    }>;
    subtotal: number;
    discount: number;
    total: number;
    couponCode?: string;
    paymentMethod: string;
    paymentProof?: string;
    shippingAddress?: string;
    notes?: string;
  }): Promise<Order | null> => {
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (data.success && data.order) {
        // Recargar pedidos
        await loadOrders();
        return data.order;
      }

      setError(data.error || 'Error al crear pedido');
      return null;
    } catch (err) {
      console.error('Error creando pedido:', err);
      setError('Error de conexión');
      return null;
    }
  };

  // Get order by ID
  const getOrderById = (id: string): Order | undefined => {
    return orders.find(o => o.id === id) || allOrders.find(o => o.id === id);
  };

  // Update order status (admin)
  const updateOrderStatus = async (orderId: string, status: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (data.success) {
        await loadAllOrders();
        return true;
      }

      setError(data.error || 'Error al actualizar estado');
      return false;
    } catch (err) {
      console.error('Error actualizando estado:', err);
      return false;
    }
  };

  // Update order item delivery (admin)
  const updateOrderItemDelivery = async (
    orderId: string,
    itemId: string,
    deliveryData: {
      deliveredKey?: string;
      deliveredAccountEmail?: string;
      deliveredAccountPassword?: string;
      appointmentDate?: string;
      appointmentTime?: string;
      appointmentPhone?: string;
    }
  ): Promise<boolean> => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          itemId,
          deliveryData,
        }),
      });

      const data = await response.json();

      if (data.success) {
        await loadAllOrders();
        return true;
      }

      setError(data.error || 'Error al actualizar entrega');
      return false;
    } catch (err) {
      console.error('Error actualizando entrega:', err);
      return false;
    }
  };

  // Validate coupon
  const validateCoupon = async (code: string, cartTotal: number): Promise<{
    valid: boolean;
    discount: number;
    coupon?: Coupon;
    error?: string;
  }> => {
    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ code, cartTotal }),
      });

      const data = await response.json();

      if (data.success) {
        return {
          valid: true,
          discount: data.discount,
          coupon: data.coupon,
        };
      }

      return {
        valid: false,
        discount: 0,
        error: data.error || 'Cupón no válido',
      };
    } catch (err) {
      console.error('Error validando cupón:', err);
      return {
        valid: false,
        discount: 0,
        error: 'Error de conexión',
      };
    }
  };

  // Get admin stats
  const getAdminStats = async () => {
    if (!user || (user.role !== 'admin' && user.role !== 'ADMIN')) return null;

    try {
      const response = await fetch('/api/admin/stats', {
        method: 'GET',
        credentials: 'include',
      });

      const data = await response.json();

      if (data.success) {
        return data.stats;
      }

      return null;
    } catch (err) {
      console.error('Error obteniendo estadísticas:', err);
      return null;
    }
  };

  // Verificar si es admin
  const isAdmin = user?.role === 'admin' || user?.role === 'ADMIN';

  // Auto-cargar pedidos del usuario cuando se autentica
  useEffect(() => {
    if (user) {
      loadOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        error,
        clearError,
        orders,
        allOrders,
        loadOrders,
        loadAllOrders,
        addOrder,
        getOrderById,
        updateOrderStatus,
        updateOrderItemDelivery,
        validateCoupon,
        isAdmin,
        getAdminStats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
