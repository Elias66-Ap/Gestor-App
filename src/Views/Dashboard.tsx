import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Plus,
  UserPlus,
  Pencil,
  Trash2,
  AlertCircle,
} from "lucide-react";
import OrdenModal from "../Components/Modals/OrdenModal";
import ClienteModal from "../Components/Modals/ClienteModal";
import clienteAxios from "../Api/Axios";
import { useAuth } from "../Context/AuthContext";

// --- INTERFACES ---
interface Cliente {
  id: number;
  name_client: string;
  name_brand: string;
}

interface Compra {
  id: number;
  purchase_date: string;
  total_final: string | number;
  amount_deposited: string | number;
  status: number;
  client: Cliente;
}

const Dashboard: React.FC = () => {
  const [compras, setCompras] = useState<Compra[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const { user, loading: authLoading } = useAuth();

  const [isOrdenModalOpen, setIsOrdenModalOpen] = useState(false);
  const [isClienteModalOpen, setIsClienteModalOpen] = useState(false);

  // --- CARGA DE DATOS ---
  const obtenerDatosIniciales = async () => {
    if (!user?.id) return;
    try {
      setCargando(true);
      // Ejecutamos ambas peticiones en paralelo para mayor eficiencia
      const [resCompras, resClientes] = await Promise.all([
        clienteAxios.get(`/compras/${user.id}`),
        clienteAxios.get(`/clientes/${user.id}`),
      ]);

      if (resCompras.data?.data) setCompras(resCompras.data.data);
      if (resClientes.data?.data) setClientes(resClientes.data.data);
    } catch (error) {
      console.error("Error cargando datos del Dashboard:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      obtenerDatosIniciales();
    }
  }, [user, authLoading]);

  // --- MANEJADORES DE MODALES Y API ---
  // --- GUARDAR NUEVA ORDEN ---
  const handleSaveOrder = async (data: any) => {
    if (!user?.id) return; // Seguridad: Si no hay usuario, no hacemos nada

    try {
      // Combinamos los datos del modal con el ID del usuario
      const payload = {
        ...data,
        user_id: user.id,
      };

      const response = await clienteAxios.post("/compras", payload);

      // Si tu API responde con el objeto creado, lo agregamos a la lista
      // o simplemente refrescamos los datos del servidor
      await obtenerDatosIniciales();

      setIsOrdenModalOpen(false);
      alert("Orden creada con éxito");
    } catch (error) {
      console.error("Error guardando orden:", error);
    }
  };

  // --- GUARDAR NUEVO CLIENTE ---
  const handleSaveClient = async (data: any) => {
    if (!user?.id) return;

    try {
      // Combinamos los datos del modal con el ID del usuario
      const payload = {
        ...data,
        user_id: user.id,
      };

      await clienteAxios.post("/clientes", payload);

      // Refrescamos la lista de clientes para que aparezca en el select de "Nueva Orden"
      const res = await clienteAxios.get(`/clientes/${user.id}`);
      if (res.data?.data) setClientes(res.data.data);

      setIsClienteModalOpen(false);
      alert("Cliente registrado correctamente");
    } catch (error) {
      console.error("Error guardando cliente:", error);
    }
  };

  const handleEliminar = async (id: number) => {
    if (window.confirm("¿Estás seguro de eliminar este registro?")) {
      try {
        await clienteAxios.delete(`/compras/${id}`);
        setCompras(compras.filter((c) => c.id !== id));
      } catch (error) {
        alert("No se pudo eliminar el registro");
      }
    }
  };

  const handleEditar = (id: number) => {
    console.log("Editar compra ID:", id);
  };

  // --- CÁLCULOS DINÁMICOS ---
  const stats = useMemo(() => {
    const pendiente = compras.reduce((acc, curr) => {
      const saldo = Number(curr.total_final) - Number(curr.amount_deposited);
      return acc + (saldo > 0 ? saldo : 0);
    }, 0);
    return {
      pendiente,
      total: compras.length,
      depositado: compras.reduce(
        (acc, c) => acc + Number(c.amount_deposited),
        0,
      ),
    };
  }, [compras]);

  const formatearDinero = (monto: any) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
      minimumFractionDigits: 2,
    }).format(Number(monto));
  };

  return (
    <div className="p-4 md:p-8 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      {/* HEADER ADAPTATIVO */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-800 tracking-tight">
            Panel de Control
          </h2>
          <p className="text-gray-400 text-sm font-medium">
            Gestiona tus ventas y cobros
          </p>
        </div>

        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
          <button
            onClick={() => setIsClienteModalOpen(true)}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 px-5 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <UserPlus size={20} />{" "}
            <span className="text-sm">Nuevo Cliente</span>
          </button>

          <button
            onClick={() => setIsOrdenModalOpen(true)}
            className="flex-1 bg-[#007B5E] hover:bg-[#005f48] text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Plus size={20} /> <span className="text-sm">Nueva Orden</span>
          </button>
        </div>
      </header>

      {/* TARJETAS KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
        <StatCard
          title="SALDO PENDIENTE"
          value={formatearDinero(stats.pendiente)}
          sub={`S/${stats.total} órdenes registradas`}
          color="orange"
          alert={stats.pendiente > 0}
        />
        <StatCard
          title="TOTAL COBRADO"
          value={formatearDinero(stats.depositado)}
          sub="Capital en cuenta"
          color="emerald"
        />
        <StatCard
          title="CLIENTES ACTIVOS"
          value={clientes.length}
          sub="Base de datos real"
          color="indigo"
        />
      </div>

      {/* TABLA DE ÓRDENES */}
      <div className="bg-white rounded-[24px] md:rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 md:p-6 border-b border-gray-50 flex flex-col md:flex-row gap-4 justify-between items-center">
          <h3 className="font-bold text-gray-800 hidden md:block">
            Últimos Movimientos
          </h3>
          <div className="relative w-full md:w-80 group">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="Buscar cliente o marca..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-transparent focus:border-emerald-500 focus:bg-white border rounded-xl text-sm outline-none transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 text-[10px] uppercase font-black text-gray-400 tracking-widest">
              <tr>
                <th className="px-6 py-5 whitespace-nowrap">Cliente / Marca</th>
                <th className="px-6 py-5 whitespace-nowrap">Fecha</th>
                <th className="px-6 py-5 whitespace-nowrap">Estado</th>
                <th className="px-6 py-5 whitespace-nowrap">Total</th>
                <th className="px-6 py-5 whitespace-nowrap">Saldo</th>
                <th className="px-6 py-5 text-center whitespace-nowrap">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {cargando ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-20 text-gray-400 italic"
                  >
                    Cargando datos...
                  </td>
                </tr>
              ) : compras.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-20 text-gray-400">
                    No hay órdenes para mostrar
                  </td>
                </tr>
              ) : (
                compras.map((item) => {
                  const saldo =
                    Number(item.total_final) - Number(item.amount_deposited);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50/50 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="hidden xs:flex w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 items-center justify-center font-bold text-[10px] border border-emerald-100">
                            {item.client.name_brand
                              .substring(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-800 leading-none">
                              {item.client.name_client}
                            </p>
                            <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-tighter">
                              {item.client.name_brand}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-gray-500 whitespace-nowrap">
                        {item.purchase_date}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[9px] font-black ${
                            item.status === 1
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-orange-50 text-orange-600"
                          }`}
                        >
                          {item.status === 1 ? "ACTIVO" : "PENDIENTE"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-black text-gray-800">
                        {formatearDinero(item.total_final)}
                      </td>
                      <td
                        className={`px-6 py-4 text-sm font-black ${saldo > 0 ? "text-red-500" : "text-gray-300"}`}
                      >
                        {saldo > 0 ? formatearDinero(saldo) : "PAGADO"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEditar(item.id)}
                            className="p-2 text-gray-400 hover:text-emerald-600 transition-colors"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleEliminar(item.id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALES */}
      <OrdenModal
        isOpen={isOrdenModalOpen}
        onClose={() => setIsOrdenModalOpen(false)}
        onSave={handleSaveOrder}
        clients={clientes}
      />
      <ClienteModal
        isOpen={isClienteModalOpen}
        onClose={() => setIsClienteModalOpen(false)}
        onSave={handleSaveClient}
      />
    </div>
  );
};

const StatCard = ({ title, value, sub, color, alert }: any) => (
  <div className="bg-white p-5 md:p-6 rounded-[24px] border border-gray-100 shadow-sm relative overflow-hidden">
    <div className="flex justify-between items-start mb-3">
      <span className="text-[10px] font-black text-gray-400 tracking-widest uppercase">
        {title}
      </span>
      {alert && (
        <div className="bg-red-50 text-red-600 p-1 rounded-lg">
          <AlertCircle size={14} className="animate-pulse" />
        </div>
      )}
    </div>
    <div className="flex flex-col">
      <span className="text-xl md:text-2xl font-black text-gray-800 tracking-tight">
        {value}
      </span>
      <span
        className={`text-[11px] font-bold mt-1 ${color === "emerald" ? "text-emerald-500" : "text-gray-400"}`}
      >
        {sub}
      </span>
    </div>
    <div
      className={`absolute bottom-0 left-0 w-full h-1 bg-${color}-500 opacity-20`}
    ></div>
  </div>
);

export default Dashboard;
