
import React, { useState } from 'react';
import { Order, OrderType, OrderStatus, OrderItem, ItemStatus } from '../types';

interface CreateOrderModalProps {
  onClose: () => void;
  onSubmit: (order: Order) => void;
}

interface PendingItem {
  reference: string;
  description: string;
  photo: string | null;
}

const CreateOrderModal: React.FC<CreateOrderModalProps> = ({ onClose, onSubmit }) => {
  const [licensePlate, setLicensePlate] = useState('');
  const [type, setType] = useState<OrderType>(OrderType.STOCK);
  const [items, setItems] = useState<PendingItem[]>([{ reference: '', description: '', photo: null }]);

  const handleAddItem = () => setItems([...items, { reference: '', description: '', photo: null }]);
  const handleRemoveItem = (index: number) => { if (items.length > 1) setItems(items.filter((_, i) => i !== index)); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licensePlate) return alert('Indica la matrícula');
    
    const orderItems: OrderItem[] = items.filter(i => i.reference || i.photo).map(i => ({
      id: Math.random().toString(36).substr(2, 9),
      reference: i.reference.toUpperCase(),
      description: i.description,
      photo: i.photo || undefined,
      status: ItemStatus.PENDING
    }));

    onSubmit({
      id: Math.random().toString(36).substr(2, 9),
      licensePlate: licensePlate.toUpperCase(),
      type,
      status: OrderStatus.PENDING,
      createdAt: Date.now(),
      items: orderItems,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-end md:items-center justify-center">
      <div className="bg-white w-full h-[95vh] md:h-auto md:max-w-3xl md:rounded-[2.5rem] rounded-t-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        <div className="px-6 py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-xl font-black text-slate-900">NUEVO PEDIDO</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Completar para el almacén</p>
          </div>
          <button onClick={onClose} className="p-3 text-slate-400 hover:text-red-500 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Matrícula vehículo</label>
              <input 
                type="text" 
                value={licensePlate} 
                onChange={(e) => setLicensePlate(e.target.value)}
                placeholder="0000XXX"
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 outline-none font-black text-xl uppercase"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Urgencia</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(OrderType).map((t) => (
                  <button key={t} type="button" onClick={() => setType(t)} className={`py-4 rounded-2xl text-[10px] font-black transition-all border-2 ${type === t ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 text-slate-500'}`}>
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Piezas a solicitar</label>
              <button type="button" onClick={handleAddItem} className="text-[10px] font-black text-blue-600 uppercase flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Añadir otra
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="p-4 md:p-6 bg-slate-50 rounded-3xl border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <input 
                      type="text" 
                      placeholder="Referencia o Nombre"
                      value={item.reference}
                      onChange={(e) => {
                        const ni = [...items]; ni[index].reference = e.target.value; setItems(ni);
                      }}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold uppercase text-sm"
                    />
                    <textarea 
                      placeholder="Notas adicionales..."
                      value={item.description}
                      onChange={(e) => {
                        const ni = [...items]; ni[index].description = e.target.value; setItems(ni);
                      }}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs h-20 resize-none"
                    />
                  </div>
                  <div className="relative h-32 md:h-full min-h-[120px]">
                    <label className="w-full h-full flex flex-col items-center justify-center bg-white border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-100">
                      {item.photo ? (
                        <img src={item.photo} className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <div className="text-center">
                          <svg className="w-8 h-8 mx-auto text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          <span className="text-[10px] font-black text-slate-400">FOTO PIEZA</span>
                        </div>
                      )}
                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const ni = [...items]; ni[index].photo = reader.result as string; setItems(ni);
                          };
                          reader.readAsDataURL(file);
                        }
                      }} />
                    </label>
                    {item.photo && (
                      <button onClick={() => { const ni = [...items]; ni[index].photo = null; setItems(ni); }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-lg">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>

        <div className="p-6 md:p-8 bg-white border-t border-slate-100">
          <button onClick={handleSubmit} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-3xl font-black text-base shadow-2xl shadow-blue-200 transition-all uppercase tracking-widest">
            Enviar Pedido
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateOrderModal;
