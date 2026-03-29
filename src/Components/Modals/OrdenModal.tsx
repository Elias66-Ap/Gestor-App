import React, { useState } from "react";
import { X, Calendar, FileText, ChevronDown } from "lucide-react";

interface OrdenModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  clients: any[]; // Lista de clientes para el select
}

const OrdenModal: React.FC<OrdenModalProps> = ({ isOpen, onClose, onSave, clients }) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    id_user: 0, // Este campo lo puedes llenar automáticamente con el ID del usuario logueado desde el contexto
    id_client: 0,
    purchase_date: new Date().toISOString().split('T')[0], // Fecha de hoy por defecto
    description: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-start">
          <div>
            <h3 className="text-xl font-black text-gray-800">Nueva Orden de Compra</h3>
            <p className="text-sm text-gray-400 font-medium mt-1">Inicia una nueva lista de compras para un cliente.</p>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-50 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all">
            <X size={20} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {/* Selector de Cliente */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Seleccionar Cliente</label>
            <div className="relative">
              <select 
                required
                className="w-full pl-4 pr-10 py-3.5 bg-gray-50 rounded-2xl border border-transparent focus:bg-white focus:border-emerald-500 outline-none transition-all font-medium text-gray-700 appearance-none cursor-pointer"
                value={formData.id_client}
                onChange={(e) => setFormData({...formData, id_client: parseInt(e.target.value)})}
              >
                <option value="" disabled>Elige un cliente...</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.name_client} - {client.name_brand}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
            </div>
          </div>

          {/* Fecha */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Fecha de Pedido</label>
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
              <input 
                type="date" 
                required
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 rounded-2xl border border-transparent focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-gray-700 uppercase"
                value={formData.purchase_date}
                onChange={(e) => setFormData({...formData, purchase_date: e.target.value})}
              />
            </div>
          </div>

          {/* Notas */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Notas o Referencia</label>
              <span className="text-[10px] font-bold text-gray-300 uppercase">Opcional</span>
            </div>
            <textarea 
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 rounded-2xl border border-transparent focus:bg-white focus:border-emerald-500 outline-none transition-all font-medium text-gray-700 placeholder:text-gray-400 resize-none"
              placeholder="Instrucciones especiales, código de referencia..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          {/* Footer Botones */}
          <div className="pt-4 flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" className="px-8 py-3 bg-[#007B5E] text-white rounded-xl font-bold shadow-lg shadow-emerald-100 hover:bg-[#006049] transition-all active:scale-95 flex items-center gap-2">
              <FileText size={18} /> Crear Orden
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrdenModal;