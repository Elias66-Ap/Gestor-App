import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import clienteAxios from "../Api/Axios";
import { useAuth } from "../Context/AuthContext";

const Login: React.FC = () => {
  // Estados de los campos
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  // Estado de Errores: Ahora es un objeto para identificar errores específicos
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});
  const navigate = useNavigate();
  /**
   * VALIDACIÓN EN VIVO:
   * useMemo memoriza el resultado. Si el email está vacío O la contraseña
   * tiene menos de 6 caracteres, esta variable será TRUE.
   */
  const isFormInvalid = useMemo(() => {
    return email.trim() === "" || password.length < 6;
  }, [email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const response = await clienteAxios.post("/login", { email, password });

      // 1. DEPUREMOS: Mira en la consola qué responde EXACTAMENTE Laravel
      console.log("Respuesta completa de la API:", response.data);

      // 2. ACCESO DINÁMICO:
      // Si Laravel usa un Resource, será response.data.data
      // Si Laravel responde directo, será response.data
      const data = response.data.data || response.data;

      if (!data.token) {
        throw new Error("El servidor no devolvió un token");
      }
      // 3. USAR SOLO EL CONTEXTO:
      // No necesitas localStorage.setItem aquí, porque tu login() del AuthContext ya lo hace.
      login(data.token, data.user);

      navigate("/dashboard");
    } catch (err: any) {
      console.error("Error capturado:", err); // Esto te dirá si el error es de JS o de Red

      if (err.response?.status === 422) {
        const serverErrors = err.response.data.errors;
        setErrors({
          email: serverErrors.email ? serverErrors.email[0] : undefined,
          password: serverErrors.password
            ? serverErrors.password[0]
            : undefined,
        });
      } else {
        setErrors({
          general:
            err.response?.data?.message || err.message || "Error de conexión",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    /**
     * RESPONSIVE TIP:
     * Agregamos 'p-4' para que en móviles la tarjeta no pegue a los bordes físicos.
     */
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      {/**
       * RESPONSIVE TIP:
       * 'w-full' asegura que use el ancho disponible en móvil.
       * 'max-w-md' evita que se estire demasiado en tablets/PC.
       */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        {/* Encabezado */}
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-green-100 rounded-full mb-3">
            <span className="text-3xl">🍏</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            Merca-Gestor
          </h1>
          <p className="text-gray-500 text-sm font-semibold ">Inicia Sesión</p>
        </div>

        {/* Error General (Ej. "Credenciales incorrectas" o "Error de servidor") */}
        {errors.general && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm border border-red-200 text-center animate-pulse">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* CAMPO EMAIL */}
          <div>
            <label className="block text-start text-sm font-semibold text-gray-600 mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all text-base ${
                errors.email ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
              placeholder="Ej: ejemplo@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {/* Mensaje de error específico debajo del input */}
            {errors.email && (
              <p className="text-red-500 text-xs mt-1 font-bold text-start">
                *{errors.email}
              </p>
            )}
          </div>

          {/* CAMPO PASSWORD */}
          <div>
            <label className="block text-start text-sm font-semibold text-gray-600 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all text-base ${
                errors.password ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {/* Mensaje de error específico */}
            {errors.password && (
              <p className="text-red-500 text-xs mt-1 font-bold text-start">
                *{errors.password}
              </p>
            )}
            {/* Ayuda visual: Muestra cuántos caracteres faltan si no hay error pero es corto */}
            {!errors.password && password.length > 0 && password.length < 6 && (
              <p className="text-gray-400 text-xs mt-1 text-end">
                Faltan {6 - password.length} caracteres
              </p>
            )}
          </div>

          <button
            type="submit"
            // El botón se deshabilita si está cargando O si el formulario es inválido
            disabled={loading || isFormInvalid}
            /**
             * UX TIP:
             * Cambiamos el color a gris si 'isFormInvalid' es true.
             * El usuario visualmente sabe que "le falta algo" antes de hacer clic.
             */
            className={`w-full py-3.5 rounded-lg text-white font-bold transition-all shadow-lg active:scale-95 ${
              loading || isFormInvalid
                ? "bg-gray-300 cursor-not-allowed shadow-none"
                : "bg-green-600 hover:bg-green-700 shadow-green-200"
            }`}
          >
            {loading ? "Cargando..." : "ENTRAR"}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-gray-400">
          <p>Merca-Gestor v1.0 © 2026</p>
          <p className="mt-1">Acceso optimizado para dispositivos móviles</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
