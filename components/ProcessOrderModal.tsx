
import React, { useState } from 'react';
import { Order, OrderStatus, StockStatus, Availability } from '../types';

interface ProcessOrderModalProps {
  order: Order;
  onClose: () => void;
  onSubmit: (order: Order) => void;
}

const ProcessOrderModal: React.FC<ProcessOrderModalProps> = ({ order, onClose, onSubmit }) => {
  const [stockStatus, setStockStatus] = useState<StockStatus>(order.stockStatus || StockStatus.IN_STOCK);
  const [availability, setAvailability] = useState<Availability>(order.availability || Availability.AVAILABLE);
  const [estimatedDate, setEstimatedDate] = useState(order.estimatedDate || '');
  const [orderNumber, setOrderNumber] = useState(order.orderNumber || '');
  const [orderNumber2, setOrderNumber2] = useState(order.orderNumber2 || '');
  const [orderPhoto, setOrderPhoto] = useState<string | null>(order.orderPhoto || null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOrderPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedOrder: Order = {
      ...order,
      status: stockStatus === StockStatus.IN_STOCK ? OrderStatus.PROCESSED : OrderStatus.ORDERED_FABRIC,
      stockStatus,
      orderNumber: orderNumber.toUpperCase(),
      orderNumber2: orderNumber2.toUpperCase(),
      orderPhoto: orderPhoto || undefined,
      availability: stockStatus === StockStatus.ORDERED ? availability : undefined,
      estimatedDate: (stockStatus === StockStatus.ORDERED && availability === Availability.PENDING) ? estimatedDate : undefined,
      processedAt: Date.now(),
    };

    onSubmit(updatedOrder);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden my-8">
        <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Gestionar Pedido</h3>
            <p className="text-xs text-slate-400 font-medium">Matrícula: {order.licensePlate || 'Sin Mat'}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nº Pedido 1</label>
                <input 
                  type="text" 
                  value={orderNumber} 
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="Ej. ORD-001"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700 uppercase"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nº Pedido 2 (Opcional)</label>
                <input 
                  type="text" 
                  value={orderNumber2} 
                  onChange={(e) => setOrderNumber2(e.target.value)}
                  placeholder="Ej. ORD-002"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700 uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Foto del Pedido / Albarán</label>
              <div className="flex items-center gap-4">
                <label className="flex-1 flex flex-col items-center justify-center h-32 border-2 border-dashed border-slate-200 rounded-2xl hover:bg-slate-50 cursor-pointer transition-all relative overflow-hidden">
                  {!orderPhoto ? (
                    <>
                      <svg className="w-8 h-8 text-slate-300 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      <span className="text-[10px] font-black text-slate-400 uppercase">Añadir Foto</span>
                    </>
                  ) : (
                    <img src={orderPhoto} alt="Albarán" className="w-full h-full object-cover" />
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
                {orderPhoto && (
                  <button type="button" onClick={() => setOrderPhoto(null)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Estado del Stock</label>
              <div className="grid grid-cols-2 gap-2">
                {[StockStatus.IN_STOCK, StockStatus.ORDERED].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStockStatus(s)}
                    className={`py-3 rounded-xl text-sm font-bold border-2 transition-all ${
                      stockStatus === s ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {stockStatus === StockStatus.ORDERED && (
              <>
                <div className="animate-in slide-in-from-top-2 duration-300 space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Disponibilidad Fábrica</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[Availability.AVAILABLE, Availability.PENDING].map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => setAvailability(a)}
                          className={`py-3 rounded-xl text-[10px] font-bold border-2 transition-all uppercase tracking-tighter ${
                            availability === a ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'
                          }`}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>

                  {availability === Availability.PENDING && (
                    <div className="animate-in slide-in-from-top-2 duration-300">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Fecha Estimada</label>
                      <input 
                        type="date" 
                        value={estimatedDate} 
                        onChange={(e) => setEstimatedDate(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                        required
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <button 
            type="submit" 
            className="w-full bg-slate-800 hover:bg-slate-900 text-white py-4 rounded-2xl font-bold shadow-xl shadow-slate-200 transition-all transform active:scale-[0.98]"
          >
            Guardar y Notificar
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProcessOrderModal;
