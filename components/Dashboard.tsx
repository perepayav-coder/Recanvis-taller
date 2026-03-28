
import React, { useState } from 'react';
import { Order, UserRole, OrderType, OrderStatus, ItemStatus, OrderItem } from '../types';
import OrderCard from './OrderCard';
import CreateOrderModal from './CreateOrderModal';
import ProcessOrderModal from './ProcessOrderModal';

interface DashboardProps {
  role: UserRole;
  orders: Order[];
  onAddOrder: (order: Order) => void;
  onUpdateOrder: (order: Order) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ role, orders, onAddOrder, onUpdateOrder }) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedOrderToProcess, setSelectedOrderToProcess] = useState<Order | null>(null);
  const [itemToConfirmReceive, setItemToConfirmReceive] = useState<{order: Order, item: OrderItem} | null>(null);
  const [deliveryPhoto, setDeliveryPhoto] = useState<string | null>(null);
  
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [searchPlate, setSearchPlate] = useState<string>('');

  const handleConfirmItemReceive = () => {
    if (itemToConfirmReceive) {
      const { order, item } = itemToConfirmReceive;
      const updatedItems = order.items.map(i => 
        i.id === item.id ? { ...i, status: ItemStatus.RECEIVED, receivedAt: Date.now(), deliveryPhoto: deliveryPhoto || undefined } : i
      );
      const allReceived = updatedItems.every(i => i.status === ItemStatus.RECEIVED);
      
      onUpdateOrder({ 
        ...order, 
        items: updatedItems,
        status: allReceived ? OrderStatus.RECEIVED : order.status,
        receivedAt: allReceived ? Date.now() : order.receivedAt
      });
      setItemToConfirmReceive(null);
      setDeliveryPhoto(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    if (showArchived) { if (!o.archived) return false; } 
    else { if (o.archived) return false; }

    let matchesSearch = true;
    if (searchPlate) {
      matchesSearch = o.licensePlate?.toLowerCase().includes(searchPlate.toLowerCase()) || 
                      o.items.some(i => i.reference.toLowerCase().includes(searchPlate.toLowerCase()));
    }

    let matchesStatus = true;
    if (statusFilter === 'PENDING') matchesStatus = o.status === OrderStatus.PENDING;
    else if (statusFilter === 'PROCESSED') matchesStatus = o.status === OrderStatus.PROCESSED || o.status === OrderStatus.ORDERED_FABRIC;
    else if (statusFilter === 'RECEIVED') matchesStatus = o.status === OrderStatus.RECEIVED;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4 md:space-y-8 pb-24 md:pb-12">
      {/* Header adaptable */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-3xl font-black text-slate-900 tracking-tight">
            {showArchived ? 'Historial de Pedidos' : 'Pedidos Activos'}
          </h2>
          <p className="text-slate-500 text-sm md:text-base">
            {showArchived ? 'Consultando piezas ya montadas' : `Gestionando ${filteredOrders.length} solicitudes`}
          </p>
        </div>
        
        <div className="hidden md:flex items-center gap-3">
          <button 
            onClick={() => setShowArchived(!showArchived)}
            className="px-5 py-3 rounded-2xl font-bold text-xs bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
            {showArchived ? 'Ver Pedidos en Curso' : 'Ver Historial / Archivados'}
          </button>
          {role === 'USER' && !showArchived && (
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-black shadow-xl shadow-blue-200 transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
              NUEVO PEDIDO
            </button>
          )}
        </div>
      </div>

      {/* Filtros Responsivos */}
      <div className="bg-white p-4 md:p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-4 md:space-y-6">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6">
          <div className="flex-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Búsqueda rápida</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </span>
              <input 
                type="text"
                placeholder="Matrícula o Referencia..."
                value={searchPlate}
                onChange={(e) => setSearchPlate(e.target.value)}
                className="w-full pl-12 pr-4 py-3 md:py-4 bg-slate-50 border border-slate-100 rounded-[1.25rem] text-base font-bold text-slate-800 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
              />
            </div>
          </div>
          
          <div className="md:w-px md:h-16 bg-slate-100 hidden md:block"></div>

          <div className="overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block ml-1">Filtrar estado</label>
            <div className="flex gap-2">
              {[
                { id: 'ALL', label: 'Todos' },
                { id: 'PENDING', label: 'Pendientes' },
                { id: 'PROCESSED', label: 'Proceso' },
                { id: 'RECEIVED', label: 'Recibidos' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-6 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all ${
                    statusFilter === f.id ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-500 border border-slate-100 hover:bg-slate-200'
                  }`}
                >
                  {f.label.toUpperCase()}
                </button>
              ))}
              <button 
                onClick={() => setShowArchived(!showArchived)}
                className="md:hidden px-6 py-2.5 rounded-full text-xs font-black whitespace-nowrap bg-amber-100 text-amber-700 border border-amber-200"
              >
                {showArchived ? 'VER ACTIVOS' : 'VER HISTORIAL'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid adaptable: 1 col en movil, 2 en tablet, 3 en desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
            <OrderCard 
              key={order.id} 
              order={order} 
              role={role} 
              onProcess={() => setSelectedOrderToProcess(order)}
              onReceiveItem={(item) => setItemToConfirmReceive({order, item})}
              onArchive={() => onUpdateOrder({...order, archived: true})}
            />
          ))
        ) : (
          <div className="col-span-full py-16 flex flex-col items-center justify-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 text-slate-400">
            <p className="text-lg font-bold">No hay pedidos registrados</p>
          </div>
        )}
      </div>

      {/* Botón Flotante para Móvil (FAB) */}
      {role === 'USER' && !showArchived && (
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="md:hidden fixed bottom-6 right-6 w-16 h-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition-transform z-40 shadow-blue-400"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
        </button>
      )}

      {/* Modales */}
      {isCreateModalOpen && <CreateOrderModal onClose={() => setIsCreateModalOpen(false)} onSubmit={onAddOrder} />}
      {selectedOrderToProcess && <ProcessOrderModal order={selectedOrderToProcess} onClose={() => setSelectedOrderToProcess(null)} onSubmit={onUpdateOrder} />}
      
      {itemToConfirmReceive && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[200] flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white rounded-t-[2.5rem] md:rounded-[2.5rem] w-full max-w-md shadow-2xl p-8 md:p-10 animate-in slide-in-from-bottom duration-300">
            <h3 className="text-xl font-black text-slate-900 mb-6 text-center">Recepción de Pieza</h3>
            <div className="space-y-6">
               <label className="block bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-8 text-center cursor-pointer hover:bg-slate-100 transition-colors">
                 <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => {
                   const file = e.target.files?.[0];
                   if (file) {
                     const reader = new FileReader();
                     reader.onloadend = () => setDeliveryPhoto(reader.result as string);
                     reader.readAsDataURL(file);
                   }
                 }} />
                 {deliveryPhoto ? (
                   <img src={deliveryPhoto} alt="Preview" className="w-full h-32 object-cover rounded-2xl" />
                 ) : (
                   <>
                     <svg className="w-10 h-10 mx-auto text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                     <p className="text-[10px] font-black text-slate-400 uppercase">Hacer foto de la pieza</p>
                   </>
                 )}
               </label>
               <div className="flex flex-col gap-3">
                 <button onClick={handleConfirmItemReceive} className="w-full bg-green-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-green-100">Confirmar Recepción</button>
                 <button onClick={() => { setItemToConfirmReceive(null); setDeliveryPhoto(null); }} className="w-full py-4 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Cancelar</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
