import axios from 'axios';

const clienteAxios = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
        'Accept' : 'application/json',
        'Content-Type' : 'application/json'
    }
});

/**
 * Interceptor de peticiones:
 * Este bloque de codigo se ejecuta ANTES de que cada peticion salga hacia el servidor.
 * es ideal para adjuntar el token de seguridad automaticamente
*/
clienteAxios.interceptors.request.use((config) => {
    //Buscamos el token que guardamos en el Login:
    const token = localStorage.getItem('AUTH_TOKEN');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
})

export default clienteAxios;