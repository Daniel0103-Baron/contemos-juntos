import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptor para evitar caché en peticiones GET
api.interceptors.request.use(config => {
    // Prevenir almacenamiento en caché de peticiones GET para que el stock y los listados se actualicen dinámicamente
    if (config.method === 'get' || config.method === 'GET') {
        config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
        config.headers['Pragma'] = 'no-cache';
        config.headers['Expires'] = '0';
        
        // Agregar parámetro de tiempo único a la URL
        const separator = config.url.includes('?') ? '&' : '?';
        config.url = `${config.url}${separator}_t=${Date.now()}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
    response => response,
    error => {
        // Manejo de errores específicos
        if (error.response?.status === 401) {
            // Si ya estamos en login, no redirigir (es un intento de login fallido)
            if (window.location.pathname !== '/login') {
                localStorage.removeItem('token');
                localStorage.removeItem('usuario');
                window.location.href = '/login';
            }
            return Promise.reject(error);
        }

        if (error.response?.status === 403) {
            return Promise.reject({
                ...error,
                mensaje: 'No tienes permisos para realizar esta acción.'
            });
        }

        if (error.response?.status === 404) {
            return Promise.reject({
                ...error,
                mensaje: 'El recurso solicitado no fue encontrado.'
            });
        }

        if (error.response?.status === 500) {
            return Promise.reject({
                ...error,
                mensaje: 'Error interno del servidor. Por favor, intenta más tarde.'
            });
        }

        if (!error.response) {
            return Promise.reject({
                ...error,
                mensaje: 'Error de conexión. Verifica tu conexión a internet.'
            });
        }

        return Promise.reject(error);
    }
);

export default api;

