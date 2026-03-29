import React from "react";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

const Layout: React.FC = () => {
  return (
    // 'flex-col' en móvil para que el contenido baje después del navbar superior
    // 'md:flex-row' en escritorio para que el sidebar esté a la izquierda
    <div className="flex flex-col md:flex-row h-screen bg-[#F9FBFC] overflow-hidden">
      
      <Sidebar />

      {/* Área de contenido principal */}
      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <Outlet /> 
      </main>
    </div>
  );
};

export default Layout;