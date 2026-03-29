import React, { useState } from "react";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Menu, 
  X,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

const Sidebar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false); // Control móvil
  const [isCollapsed, setIsCollapsed] = useState(false); // Control desktop
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: ShoppingCart, label: "Compras", path: "/compras" },
    { icon: Package, label: "Inventario", path: "/inventario" },
    { icon: Users, label: "Clientes", path: "/clientes" },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsOpen(false); 
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <>
      {/* --- NAVBAR MÓVIL (Arriba) --- */}
      <div className="md:hidden bg-white border-b border-gray-100 p-4 flex justify-between items-center sticky top-0 z-50 w-full">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500 p-1.5 rounded-lg">
            <Package className="text-white" size={18} />
          </div>
          <span className="font-bold text-gray-800">Merca-Gestor</span>
        </div>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 bg-gray-50 rounded-lg text-gray-600">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* --- SIDEBAR PRINCIPAL --- */}
      <aside 
        className={`
          fixed inset-0 z-40 transform transition-all duration-300 ease-in-out bg-white border-r border-gray-100
          md:relative md:translate-x-0 md:translate-y-0 md:flex md:flex-col
          ${isOpen ? "translate-y-0" : "-translate-y-full md:translate-y-0"}
          ${isCollapsed ? "md:w-20" : "md:w-64"}
        `}
      >
        {/* Botón para colapsar (Solo visible en Desktop) */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex absolute -right-3 top-10 bg-white border border-gray-100 rounded-full p-1 shadow-sm hover:bg-gray-50 z-50 text-gray-400"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Logo */}
        <div className={`p-6 mb-4 flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
          <div className="bg-emerald-500 p-2 rounded-lg shrink-0">
            <Package className="text-white" size={20} />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
                <h1 className="font-bold text-gray-800 text-lg tracking-tight whitespace-nowrap">FruitAgent</h1>
                <p className="text-[10px] text-emerald-500 font-bold leading-none">PRO DASHBOARD</p>
            </div>
          )}
        </div>

        {/* Menú */}
        <nav className={`flex-1 px-4 space-y-1 ${isOpen ? "mt-20" : "mt-0"} md:mt-0`}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                  isActive 
                    ? "bg-emerald-50 text-emerald-600 font-bold" 
                    : "text-gray-400 hover:bg-gray-50"
                } ${isCollapsed ? "justify-center" : ""}`}
                title={isCollapsed ? item.label : ""}
              >
                <item.icon size={20} className="shrink-0" />
                {!isCollapsed && <span className="text-sm">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer Usuario */}
        <div className="p-4 border-t border-gray-50">
          <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : "p-2 bg-gray-50 rounded-2xl"}`}>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs shrink-0">
              {user?.name?.substring(0, 2).toUpperCase() || "GA"}
            </div>
            {!isCollapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-bold text-gray-800 truncate">{user?.name}</p>
                <button onClick={handleLogout} className="text-[10px] text-red-500 font-bold hover:underline flex items-center gap-1">
                   <LogOut size={10} /> SALIR
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Overlay Móvil */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/20 z-30 md:hidden" onClick={() => setIsOpen(false)} />
      )}
    </>
  );
};

export default Sidebar;