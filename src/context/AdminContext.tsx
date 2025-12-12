'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  GameKey, 
  OfflineAccount, 
  Appointment, 
  Order, 
  OrderStatus,
  KeyStatus,
  AccountStatus,
  AppointmentStatus,
  AdminStats,
  OrderDelivery
} from '@/types';

interface AdminContextType {
  // Keys
  keys: GameKey[];
  addKey: (key: Omit<GameKey, 'id' | 'createdAt'>) => GameKey;
  updateKeyStatus: (keyId: string, status: KeyStatus, orderId?: string, userId?: string) => void;
  deliverKey: (keyId: string, orderId: string, staffId: string) => void;
  getAvailableKeys: (productId: string) => GameKey[];
  
  // Cuentas Offline
  accounts: OfflineAccount[];
  addAccount: (account: Omit<OfflineAccount, 'id' | 'createdAt'>) => OfflineAccount;
  updateAccountStatus: (accountId: string, status: AccountStatus) => void;
  deliverAccount: (accountId: string, orderId: string, staffId: string) => void;
  getAvailableAccounts: (productId: string) => OfflineAccount[];
  
  // Citas
  appointments: Appointment[];
  createAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>) => Appointment;
  updateAppointment: (appointmentId: string, updates: Partial<Appointment>) => void;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  getAppointmentsByDate: (date: string) => Appointment[];
  getTodayAppointments: () => Appointment[];
  
  // Pedidos (gestión)
  orders: Order[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  getPendingOrders: () => Order[];
  getOrderDelivery: (orderId: string) => OrderDelivery | undefined;
  
  // Entregas
  deliveries: OrderDelivery[];
  markItemDelivered: (orderId: string, productId: string, staffId: string, keyId?: string, accountId?: string, appointmentId?: string) => void;
  
  // Stats
  getStats: () => AdminStats;
  
  // Staff check
  isStaff: boolean;
  setIsStaff: (value: boolean) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Datos mock iniciales
const MOCK_KEYS: GameKey[] = [
  { id: 'key-1', productId: 'prod-1', productName: 'GTA V Premium', key: 'XXXX-YYYY-ZZZZ-1111', platform: 'Steam', status: 'available', createdAt: '2024-12-01' },
  { id: 'key-2', productId: 'prod-1', productName: 'GTA V Premium', key: 'XXXX-YYYY-ZZZZ-2222', platform: 'Steam', status: 'available', createdAt: '2024-12-01' },
  { id: 'key-3', productId: 'prod-2', productName: 'Red Dead Redemption 2', key: 'AAAA-BBBB-CCCC-1111', platform: 'Steam', status: 'available', createdAt: '2024-12-02' },
  { id: 'key-4', productId: 'prod-3', productName: 'Cyberpunk 2077', key: 'DDDD-EEEE-FFFF-1111', platform: 'GOG', status: 'delivered', orderId: 'CEJ-TEST1', assignedTo: 'user-1', deliveredAt: '2024-12-10', createdAt: '2024-12-01' },
  { id: 'key-5', productId: 'prod-4', productName: 'FIFA 24', key: 'GGGG-HHHH-IIII-1111', platform: 'EA App', status: 'available', createdAt: '2024-12-03' },
];

const MOCK_ACCOUNTS: OfflineAccount[] = [
  { id: 'acc-1', productId: 'prod-5', productName: 'Netflix Premium', email: 'netflix1@cejack.com', password: 'pass123', platform: 'Netflix', status: 'available', createdAt: '2024-12-01' },
  { id: 'acc-2', productId: 'prod-5', productName: 'Netflix Premium', email: 'netflix2@cejack.com', password: 'pass456', platform: 'Netflix', status: 'available', createdAt: '2024-12-01' },
  { id: 'acc-3', productId: 'prod-6', productName: 'Spotify Premium', email: 'spotify1@cejack.com', password: 'spot123', platform: 'Spotify', status: 'available', createdAt: '2024-12-02' },
  { id: 'acc-4', productId: 'prod-7', productName: 'Disney+ Premium', email: 'disney1@cejack.com', password: 'disney123', platform: 'Disney+', status: 'delivered', orderId: 'CEJ-TEST2', createdAt: '2024-12-01' },
];

const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    orderId: 'CEJ-TEST3',
    userId: 'user-1',
    customerName: 'Juan Pérez',
    customerEmail: 'juan@email.com',
    customerPhone: '999888777',
    serviceType: 'tech-service',
    serviceName: 'Formateo de PC',
    description: 'Formateo completo con instalación de Windows 11 y drivers',
    scheduledDate: new Date().toISOString().split('T')[0],
    scheduledTime: '10:00',
    duration: 120,
    status: 'confirmed',
    assignedStaff: 'staff-1',
    createdAt: '2024-12-10',
    updatedAt: '2024-12-10',
  },
  {
    id: 'apt-2',
    orderId: 'CEJ-TEST4',
    userId: 'user-2',
    customerName: 'María García',
    customerEmail: 'maria@email.com',
    serviceType: 'tech-service',
    serviceName: 'Limpieza de Laptop',
    description: 'Limpieza interna, cambio de pasta térmica',
    scheduledDate: new Date().toISOString().split('T')[0],
    scheduledTime: '14:00',
    duration: 60,
    status: 'scheduled',
    createdAt: '2024-12-11',
    updatedAt: '2024-12-11',
  },
  {
    id: 'apt-3',
    orderId: 'CEJ-TEST5',
    userId: 'user-3',
    customerName: 'Carlos López',
    customerEmail: 'carlos@email.com',
    customerPhone: '999111222',
    serviceType: 'tech-service',
    serviceName: 'Instalación de Software',
    description: 'Suite de Adobe + plugins',
    scheduledDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Mañana
    scheduledTime: '09:00',
    duration: 90,
    status: 'scheduled',
    createdAt: '2024-12-11',
    updatedAt: '2024-12-11',
  },
];

export function AdminProvider({ children }: { children: ReactNode }) {
  const [keys, setKeys] = useState<GameKey[]>([]);
  const [accounts, setAccounts] = useState<OfflineAccount[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveries, setDeliveries] = useState<OrderDelivery[]>([]);
  const [isStaff, setIsStaff] = useState(false);

  // Cargar datos desde localStorage
  useEffect(() => {
    const savedKeys = localStorage.getItem('admin_keys');
    const savedAccounts = localStorage.getItem('admin_accounts');
    const savedAppointments = localStorage.getItem('admin_appointments');
    const savedOrders = localStorage.getItem('orders');
    const savedDeliveries = localStorage.getItem('admin_deliveries');
    const savedIsStaff = localStorage.getItem('isStaff');

    setKeys(savedKeys ? JSON.parse(savedKeys) : MOCK_KEYS);
    setAccounts(savedAccounts ? JSON.parse(savedAccounts) : MOCK_ACCOUNTS);
    setAppointments(savedAppointments ? JSON.parse(savedAppointments) : MOCK_APPOINTMENTS);
    setOrders(savedOrders ? JSON.parse(savedOrders) : []);
    setDeliveries(savedDeliveries ? JSON.parse(savedDeliveries) : []);
    setIsStaff(savedIsStaff === 'true');
  }, []);

  // Guardar cambios
  const saveKeys = (newKeys: GameKey[]) => {
    setKeys(newKeys);
    localStorage.setItem('admin_keys', JSON.stringify(newKeys));
  };

  const saveAccounts = (newAccounts: OfflineAccount[]) => {
    setAccounts(newAccounts);
    localStorage.setItem('admin_accounts', JSON.stringify(newAccounts));
  };

  const saveAppointments = (newAppointments: Appointment[]) => {
    setAppointments(newAppointments);
    localStorage.setItem('admin_appointments', JSON.stringify(newAppointments));
  };

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem('orders', JSON.stringify(newOrders));
  };

  const saveDeliveries = (newDeliveries: OrderDelivery[]) => {
    setDeliveries(newDeliveries);
    localStorage.setItem('admin_deliveries', JSON.stringify(newDeliveries));
  };

  // ==================== KEYS ====================
  const addKey = (keyData: Omit<GameKey, 'id' | 'createdAt'>): GameKey => {
    const newKey: GameKey = {
      ...keyData,
      id: 'key-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    saveKeys([...keys, newKey]);
    return newKey;
  };

  const updateKeyStatus = (keyId: string, status: KeyStatus, orderId?: string, userId?: string) => {
    const updated = keys.map(k => 
      k.id === keyId 
        ? { ...k, status, orderId: orderId || k.orderId, assignedTo: userId || k.assignedTo }
        : k
    );
    saveKeys(updated);
  };

  const deliverKey = (keyId: string, orderId: string, staffId: string) => {
    const updated = keys.map(k => 
      k.id === keyId 
        ? { ...k, status: 'delivered' as KeyStatus, orderId, deliveredAt: new Date().toISOString(), deliveredBy: staffId }
        : k
    );
    saveKeys(updated);
  };

  const getAvailableKeys = (productId: string) => {
    return keys.filter(k => k.productId === productId && k.status === 'available');
  };

  // ==================== ACCOUNTS ====================
  const addAccount = (accountData: Omit<OfflineAccount, 'id' | 'createdAt'>): OfflineAccount => {
    const newAccount: OfflineAccount = {
      ...accountData,
      id: 'acc-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    saveAccounts([...accounts, newAccount]);
    return newAccount;
  };

  const updateAccountStatus = (accountId: string, status: AccountStatus) => {
    const updated = accounts.map(a => 
      a.id === accountId ? { ...a, status } : a
    );
    saveAccounts(updated);
  };

  const deliverAccount = (accountId: string, orderId: string, staffId: string) => {
    const updated = accounts.map(a => 
      a.id === accountId 
        ? { ...a, status: 'delivered' as AccountStatus, orderId, deliveredAt: new Date().toISOString(), deliveredBy: staffId }
        : a
    );
    saveAccounts(updated);
  };

  const getAvailableAccounts = (productId: string) => {
    return accounts.filter(a => a.productId === productId && a.status === 'available');
  };

  // ==================== APPOINTMENTS ====================
  const createAppointment = (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>): Appointment => {
    const now = new Date().toISOString();
    const newAppointment: Appointment = {
      ...appointmentData,
      id: 'apt-' + Date.now(),
      createdAt: now,
      updatedAt: now,
    };
    saveAppointments([...appointments, newAppointment]);
    return newAppointment;
  };

  const updateAppointment = (appointmentId: string, updates: Partial<Appointment>) => {
    const updated = appointments.map(a => 
      a.id === appointmentId 
        ? { ...a, ...updates, updatedAt: new Date().toISOString() }
        : a
    );
    saveAppointments(updated);
  };

  const updateAppointmentStatus = (appointmentId: string, status: AppointmentStatus) => {
    const updates: Partial<Appointment> = { status };
    if (status === 'completed') {
      updates.completedAt = new Date().toISOString();
    }
    updateAppointment(appointmentId, updates);
  };

  const getAppointmentsByDate = (date: string) => {
    return appointments.filter(a => a.scheduledDate === date);
  };

  const getTodayAppointments = () => {
    const today = new Date().toISOString().split('T')[0];
    return getAppointmentsByDate(today);
  };

  // ==================== ORDERS ====================
  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const updated = orders.map(o => 
      o.id === orderId 
        ? { ...o, status, updatedAt: new Date().toISOString() }
        : o
    );
    saveOrders(updated);
  };

  const getPendingOrders = () => {
    return orders.filter(o => o.status === 'pending' || o.status === 'processing');
  };

  const getOrderDelivery = (orderId: string) => {
    return deliveries.find(d => d.orderId === orderId);
  };

  // ==================== DELIVERIES ====================
  const markItemDelivered = (
    orderId: string, 
    productId: string, 
    staffId: string,
    keyId?: string,
    accountId?: string,
    appointmentId?: string
  ) => {
    const existingDelivery = deliveries.find(d => d.orderId === orderId);
    
    if (existingDelivery) {
      const updated = deliveries.map(d => {
        if (d.orderId === orderId) {
          const updatedItems = d.items.map(item => 
            item.productId === productId 
              ? { 
                  ...item, 
                  delivered: true, 
                  deliveredAt: new Date().toISOString(),
                  deliveredBy: staffId,
                  keyId,
                  accountId,
                  appointmentId
                }
              : item
          );
          return {
            ...d,
            items: updatedItems,
            allDelivered: updatedItems.every(i => i.delivered),
            lastUpdate: new Date().toISOString()
          };
        }
        return d;
      });
      saveDeliveries(updated);
    }
  };

  // ==================== STATS ====================
  const getStats = (): AdminStats => {
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    
    return {
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      completedOrders: orders.filter(o => o.status === 'completed').length,
      pendingDeliveries: deliveries.filter(d => !d.allDelivered).length,
      todayAppointments: appointments.filter(a => a.scheduledDate === today).length,
      weekRevenue: orders
        .filter(o => o.createdAt >= weekAgo && o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
      availableKeys: keys.filter(k => k.status === 'available').length,
      availableAccounts: accounts.filter(a => a.status === 'available').length,
    };
  };

  // Staff toggle
  const handleSetIsStaff = (value: boolean) => {
    setIsStaff(value);
    localStorage.setItem('isStaff', value.toString());
  };

  return (
    <AdminContext.Provider
      value={{
        keys,
        addKey,
        updateKeyStatus,
        deliverKey,
        getAvailableKeys,
        accounts,
        addAccount,
        updateAccountStatus,
        deliverAccount,
        getAvailableAccounts,
        appointments,
        createAppointment,
        updateAppointment,
        updateAppointmentStatus,
        getAppointmentsByDate,
        getTodayAppointments,
        orders,
        updateOrderStatus,
        getPendingOrders,
        getOrderDelivery,
        deliveries,
        markItemDelivered,
        getStats,
        isStaff,
        setIsStaff: handleSetIsStaff,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin debe usarse dentro de un AdminProvider');
  }
  return context;
}
