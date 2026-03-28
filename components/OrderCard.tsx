
import React, { useState } from 'react';
import { Order, OrderType, OrderStatus, UserRole, StockStatus, Availability, OrderItem, ItemStatus } from '../types';

interface OrderCardProps {
  order: Order;
  role: UserRole;
  onProcess: () => void;
  onReceiveItem: (item: OrderItem) => void;
  onArchive: () => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, role, onProcess, onReceiveItem, onArchive }) => {
  const [showFullPhoto, setShowFullPhoto] = useState<string | null>(null);
  const [isConfirmingArchive, setIsConfirmingArchive] = useState(false);
  
  const isPending = order.status === OrderStatus.PENDING;
  const isProcessed = order.status === OrderStatus.PROCESSED || order.status === OrderStatus.ORDERED_FABRIC;
  const isReceived = order.status === OrderStatus.RECEIVED;

  const getStatusColor = () => {
    if (order.archived) return 'border-slate-200 opacity-75';
    if (isReceived) return 'border-green-500 bg-green-50/20';
    if (order.type === OrderType.URGENT) return 'border-red-200 bg-red-50/10';
    return 'border-slate-200';
  };

  const getBadgeColor = () => {
    if (order.archived) return 'bg-slate-200 text-slate-600';
    switch (order.status) {
      case OrderStatus.PENDING: return 'bg-yellow-100 text-yellow-700';
      case OrderStatus.PROCESSED: return 'bg-blue-100 text-blue-700';
      case OrderStatus.ORDERED_FABRIC: return 'bg-indigo-100 text-indigo-700';
      case OrderStatus.RECEIVED: return 'bg-green-100 text-green-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const receivedCount = order.items.filter(i => i.status === ItemStatus.RECEIVED).length;
  const totalCount = order.items.length;

  return (
    <div className={`relative flex flex-col p-6 rounded-[2.5rem] border-2 transition-all hover:shadow-2xl hover:-translate-y-1.5 ${getStatusColor()} bg-white`}>
      {order.type === OrderType.URGENT && !isReceived && !order.archived && (
        <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-black px-4 py-1.5 rounded-bl-2xl uppercase tracking-[0.1em] shadow-lg shadow-red-200">
          Urgente
        </div>
      )}

      {order.archived && (
        <div className="absolute top-0 right-0 bg-slate-400 text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-2xl uppercase tracking-widest">
          Archivado
        </div>
      )}

      <div className="flex justify-between items-start mb-5">
        <div>
          <span className={`text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-xl shadow-sm ${getBadgeColor()}`}>
            {order.archived ? 'FINALIZADO' : order.status}
          </span>
          <p className="text-[11px] text-slate-400 font-bold mt-2 uppercase tracking-tighter">
            {new Date(order.createdAt).toLocaleDateString()} · {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </p>
        </div>
        {!isReceived && !order.archived && (
          <div className="text-right">
             <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Matrícula</div>
             <p className="text-lg font-black text-slate-800 tracking-tight">{order.licensePlate}</p>
          </div>
        )}
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Piezas ({receivedCount}/{totalCount})</span>
          {isReceived && <span className="text-[10px] font-black text-green-600 uppercase">Todo recibido</span>}
        </div>
        
        <div className="space-y-2">
          {order.items.map((item) => (
            <div key={item.id} className={`flex items-center gap-3 p-3 rounded-2xl border transition-colors ${item.status === ItemStatus.RECEIVED ? 'bg-green-50 border-green-100' : 'bg-slate-50 border-slate-100'}`}>
              <div className="relative group">
                {item.photo ? (
                  <img 
                    src={item.photo} 
                    alt="Ref" 
                    onClick={() => setShowFullPhoto(item.photo || null)}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 cursor-zoom-in group-hover:scale-105 transition-transform" 
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center border border-slate-200 text-slate-300">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                )}
                {item.status === ItemStatus.RECEIVED && (
                  <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5 shadow-sm border-2 border-white">
                    <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-slate-700 uppercase truncate">{item.reference || 'Sin Referencia'}</p>
                {item.description && <p className="text-[10px] text-slate-400 font-medium truncate">{item.description}</p>}
                {item.status === ItemStatus.RECEIVED && item.deliveryPhoto && (
                  <button 
                    onClick={() => setShowFullPhoto(item.deliveryPhoto || null)}
                    className="text-[9px] font-bold text-blue-500 hover:underline mt-0.5"
                  >
                    Ver foto de llegada
                  </button>
                )}
              </div>

              {role === 'ADMIN' && item.status === ItemStatus.PENDING && (isProcessed || isReceived) && (
                <button 
                  onClick={() => onReceiveItem(item)}
                  className="p-2 bg-white hover:bg-green-500 hover:text-white text-green-600 rounded-xl border border-green-100 transition-all shadow-sm"
                  title="Recibir pieza"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {(isProcessed || isReceived) && (
        <div className="mt-auto pt-5 border-t border-slate-100 space-y-2">
          {(order.orderNumber || order.orderNumber2) && (
            <div className="flex flex-col gap-1.5 mb-2">
              <div className="flex justify-between items-center bg-blue-50/50 px-3 py-1.5 rounded-xl border border-blue-100">
                <span className="text-[10px] font-black text-blue-400 uppercase">Pedidos:</span>
                <div className="flex gap-2">
                  {order.orderNumber && <span className="text-xs font-black text-blue-700">{order.orderNumber}</span>}
                  {order.orderNumber2 && <span className="text-xs font-black text-blue-700 border-l border-blue-200 pl-2">{order.orderNumber2}</span>}
                </div>
              </div>
              {order.orderPhoto && (
                <button 
                  onClick={() => setShowFullPhoto(order.orderPhoto || null)}
                  className="flex items-center justify-center gap-2 py-1.5 text-[9px] font-black text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors uppercase tracking-widest"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Ver Foto Pedido
                </button>
              )}
            </div>
          )}
          <div className="flex justify-between text-[11px] px-1">
            <span className="font-bold text-slate-400 uppercase tracking-tighter">Stock Almacén:</span>
            <span className="font-black text-slate-700">{order.stockStatus}</span>
          </div>
          {order.stockStatus === StockStatus.ORDERED && (
            <div className="flex justify-between text-[11px] px-1">
              <span className="font-bold text-slate-400 uppercase tracking-tighter">Est. Llegada:</span>
              <span className="font-black text-indigo-600">{order.estimatedDate ? new Date(order.estimatedDate).toLocaleDateString() : 'Pendiente'}</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2">
        {!order.archived ? (
          <>
            {role === 'ADMIN' && isPending && (
              <button 
                onClick={onProcess}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-2xl font-bold transition-all shadow-xl shadow-blue-50 text-sm active:scale-[0.98]"
              >
                Gestionar y Pedir Piezas
              </button>
            )}
            
            {role === 'USER' && isReceived && (
              <div className="space-y-3">
                <div className="w-full flex items-center justify-center gap-2 text-green-700 font-black text-[11px] py-3 bg-green-100/50 rounded-2xl border-2 border-green-200 uppercase tracking-widest">
                  Listo para Montar
                </div>
                
                {!isConfirmingArchive ? (
                  <button 
                    onClick={() => setIsConfirmingArchive(true)}
                    className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 tracking-widest shadow-lg shadow-slate-200"
                  >
                    FINALIZAR Y ARCHIVAR
                  </button>
                ) : (
                  <div className="flex gap-2 animate-in slide-in-from-bottom-2 duration-300">
                    <button 
                      onClick={onArchive}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-3 rounded-xl text-xs font-black uppercase tracking-tighter"
                    >
                      Sí, ARCHIVAR
                    </button>
                    <button 
                      onClick={() => setIsConfirmingArchive(false)}
                      className="flex-1 bg-slate-100 text-slate-500 py-3 rounded-xl text-xs font-black uppercase tracking-tighter"
                    >
                      NO
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="w-full text-center py-3 text-slate-400 text-[10px] font-black bg-slate-50 rounded-2xl border border-slate-100 uppercase tracking-[0.2em]">
            PEDIDO COMPLETADO
          </div>
        )}
      </div>

      {showFullPhoto && (
        <div 
          className="fixed inset-0 bg-slate-900/95 z-[500] flex items-center justify-center p-6 backdrop-blur-md"
          onClick={() => setShowFullPhoto(null)}
        >
          <img src={showFullPhoto} className="max-w-full max-h-[85vh] rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border-4 border-white/10" alt="Visor" />
          <button className="absolute top-8 right-8 text-white bg-white/20 p-3 rounded-full hover:bg-red-500 transition-all">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default OrderCard;
