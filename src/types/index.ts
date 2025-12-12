// Tipos principales del proyecto

export type ProductCategory = 'game-key' | 'offline-account' | 'tech-service';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number; // Para mostrar descuentos
  image: string;
  category: ProductCategory;
  platform?: string; // Steam, Epic, PlayStation, etc.
  rating: number;
  stock: number;
  tags: string[];
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Pedidos
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';
export type PaymentMethod = 'card' | 'paypal' | 'yape' | 'plin';

export interface OrderItem {
  productId: string;
  productName: string;
  productCategory: ProductCategory;
  quantity: number;
  price: number;
  // Datos de entrega (llenados por admin al procesar)
  deliveryData?: {
    // Para game-key
    gameKey?: string;
    // Para offline-account
    accountEmail?: string;
    accountPassword?: string;
    // Para tech-service
    appointmentDate?: string;
    appointmentTime?: string;
    contactPhone?: string;
    serviceNotes?: string;
  };
  delivered?: boolean;
  deliveredAt?: string;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentProof?: string; // Código de comprobante para Yape/Plin
  status: OrderStatus;
  couponUsed?: string;
  createdAt: string;
  updatedAt: string;
}

// Cupones
export type CouponType = 'percentage' | 'fixed';

export interface Coupon {
  code: string;
  type: CouponType;
  value: number; // Porcentaje o monto fijo
  minPurchase?: number;
  maxDiscount?: number;
  expiresAt?: string;
  usageLimit?: number;
  usedCount: number;
  active: boolean;
}

// Categorías con metadata para UI
export const CATEGORIES: Record<ProductCategory, { label: string; color: string; icon: string }> = {
  'game-key': {
    label: 'Keys de Juegos',
    color: '#8b5cf6', // Violeta
    icon: '🔑',
  },
  'offline-account': {
    label: 'Cuentas Offline',
    color: '#f59e0b', // Naranja
    icon: '👤',
  },
  'tech-service': {
    label: 'Servicios Técnicos',
    color: '#10b981', // Verde
    icon: '🔧',
  },
};

// ==========================================
// SISTEMA DE GESTIÓN - ADMIN/STAFF
// ==========================================

// Roles de usuario
export type UserRole = 'customer' | 'staff' | 'admin';

export interface StaffUser extends User {
  role: UserRole;
  permissions: string[];
}

// Keys para entrega
export type KeyStatus = 'available' | 'reserved' | 'delivered' | 'revoked';

export interface GameKey {
  id: string;
  productId: string;
  productName: string;
  key: string; // La key del juego
  platform: string;
  status: KeyStatus;
  orderId?: string;
  assignedTo?: string; // userId
  deliveredAt?: string;
  deliveredBy?: string; // staffId
  notes?: string;
  createdAt: string;
}

// Cuentas Offline para entrega
export type AccountStatus = 'available' | 'reserved' | 'delivered' | 'suspended';

export interface OfflineAccount {
  id: string;
  productId: string;
  productName: string;
  email: string;
  password: string;
  platform: string;
  status: AccountStatus;
  orderId?: string;
  assignedTo?: string;
  deliveredAt?: string;
  deliveredBy?: string;
  expiresAt?: string;
  notes?: string;
  createdAt: string;
}

// Sistema de Citas para Servicios Técnicos
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';

export interface Appointment {
  id: string;
  orderId: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  serviceType: string;
  serviceName: string;
  description: string;
  scheduledDate: string;
  scheduledTime: string;
  duration: number; // minutos
  status: AppointmentStatus;
  assignedStaff?: string;
  staffNotes?: string;
  customerNotes?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Entrega de pedido (para tracking)
export type DeliveryMethod = 'email' | 'instant' | 'appointment';

export interface OrderDelivery {
  orderId: string;
  items: {
    productId: string;
    productName: string;
    category: ProductCategory;
    deliveryMethod: DeliveryMethod;
    delivered: boolean;
    deliveredAt?: string;
    deliveredBy?: string;
    keyId?: string;
    accountId?: string;
    appointmentId?: string;
  }[];
  allDelivered: boolean;
  lastUpdate: string;
}

// Estadísticas del dashboard
export interface AdminStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  pendingDeliveries: number;
  todayAppointments: number;
  weekRevenue: number;
  availableKeys: number;
  availableAccounts: number;
}

