import React, { createContext, useState, useContext, useEffect } from "react";
import clienteAxios from "../Api/Axios";

interface User {
  id: number;
  name: string;
  email: string;
  // añade aquí otros campos que devuelva tu API de Laravel
}

interface AuthContextType {
  user: User | null;
  login: (token: string, userData: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarUsuario = async () => {
      const token = localStorage.getItem("AUTH_TOKEN");
      if (token) {
        try {
          // Si hay token, pedimos a Laravel los datos del usuario
          const res = await clienteAxios.get("/user");
          setUser(res.data);
        } catch (error) {
          console.error("Token inválido o expirado");
          localStorage.removeItem("AUTH_TOKEN");
        }
      }
      setLoading(false);
    };
    cargarUsuario();
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem("AUTH_TOKEN", token);
    setUser(userData);
  };

  const logout = async () => {
  try {
    // 1. Avisamos a Laravel (usualmente la ruta es /logout o /api/logout)
    // El clienteAxios ya debería enviar el token en los headers automáticamente
    await clienteAxios.post('/logout'); 
  } catch (error) {
    console.error("Error al cerrar sesión en el servidor:", error);
    // Aunque falle el servidor, nosotros seguimos con el logout en el cliente
  } finally {
    // 2. Limpiamos todo en el navegador pase lo que pase
    localStorage.removeItem('AUTH_TOKEN');
    setUser(null);
  }
};

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto fácilmente
export const useAuth = () => useContext(AuthContext);
