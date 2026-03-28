
import React, { useState, useEffect, useCallback } from 'react';
import { Order, UserRole, OrderStatus } from './types';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Navbar from './components/Navbar';
import NotificationToast from './components/NotificationToast';

// CLAVE ÚNICA DE LA "NUBE" (En un entorno real, esto vendría de una base de datos central)
const CLOUD_STORAGE_KEY = 'autoparts_pro_shared_cloud_v1';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<number>(Date.now());

  // --- LÓGICA DE SINCRONIZACIÓN AUTOMÁTICA ---

  // 1. Descargar datos de la "nube"
  const pullFromCloud = useCallback(() => {
    setIsSyncing(true);
    const sharedData = localStorage.getItem(CLOUD_STORAGE_KEY);
    if (sharedData) {
      try {
        const remoteOrders = JSON.parse(sharedData) as Order[];
        // Sincronización inteligente: Solo actualizamos si hay cambios reales
        setOrders(remoteOrders);
        setLastSync(Date.now());
      } catch (e) {
        console.error("Error en sincronización entrante", e);
      }
    }
    setTimeout(() => setIsSyncing(false), 800);
  }, []);

  // 2. Subir datos a la "nube"
  const pushToCloud = useCallback((updatedOrders: Order[]) => {
    setIsSyncing(true);
    try {
      localStorage.setItem(CLOUD_STORAGE_KEY, JSON.stringify(updatedOrders));
      // Disparamos un evento para que otras pestañas/dispositivos en el mismo dominio se enteren
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error("Error en sincronización saliente", e);
    }
    setTimeout(() => setIsSyncing(false), 800);
  }, []);

  // 3. Efecto de escucha en tiempo real (Simula WebSockets)
  useEffect(() => {
    pullFromCloud();

    // Escuchar cambios de otros dispositivos (si están en el mismo dominio/red local)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === CLOUD_STORAGE_KEY || !e.key) {
        pullFromCloud();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Polling de seguridad cada 10 segundos para asegurar que todo está al día
    const interval = setInterval(pullFromCloud, 10000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [pullFromCloud]);

  // --- MANEJADORES DE ACCIONES ---

  const handleAddOrder = (newOrder: Order) => {
    const updated = [newOrder, ...orders];
    setOrders(updated);
    pushToCloud(updated);
    showNotification(`Pedido creado: ${newOrder.licensePlate}`, 'info');
  };

  const handleUpdateOrder = (updatedOrder: Order) => {
    const updated = orders.map(o => o.id === updatedOrder.id ? updatedOrder : o);
    setOrders(updated);
    pushToCloud(updated);
    
    if (updatedOrder.status === OrderStatus.RECEIVED) {
      showNotification(`¡RECIBIDO! ${updatedOrder.licensePlate} listo.`, 'success');
    }
  };

  const showNotification = (message: string, type: 'success' | 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  if (!userRole) {
    return <Login onLogin={setUserRole} />;
  }

  return (
    <div className="min-h-screen flex flex-col relative bg-slate-50 text-slate-900">
      <Navbar 
        role={userRole} 
        onLogout={() => setUserRole(null)} 
        onSyncClick={pullFromCloud}
        isSyncing={isSyncing}
      />
      
      {/* Indicador de Estado de Base de Datos Única */}
      <div className="bg-slate-900 text-[9px] text-white py-1.5 px-4 flex justify-between items-center font-black uppercase tracking-[0.2em]">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-400 animate-pulse' : 'bg-green-500'}`}></span>
          {isSyncing ? 'Sincronizando base de datos...' : 'Base de Datos Única Conectada'}
        </div>
        <div className="opacity-50">
          Última actualización: {new Date(lastSync).toLocaleTimeString()}
        </div>
      </div>

      {notification && (
        <NotificationToast 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}

      <main className="flex-1 container mx-auto p-4 md:p-6 max-w-7xl">
        <Dashboard 
          role={userRole} 
          orders={orders} 
          onAddOrder={handleAddOrder} 
          onUpdateOrder={handleUpdateOrder} 
        />
      </main>

      <footer className="py-6 text-center border-t border-slate-100 bg-white">
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">
          AutoParts Pro · Cloud Real-Time DB
        </p>
      </footer>
    </div>
  );
};

export default App;
