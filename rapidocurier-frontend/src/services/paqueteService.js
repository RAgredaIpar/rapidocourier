import api from './api';

export const paqueteService = {
    getPaquetes: async () => {
        const response = await api.get('/paquetes');
        return response.data;
    },

    getCategorias: async () => {
        const response = await api.get('/categorias');
        return response.data;
    },

    crearEnvio: async (paqueteData) => {
        const response = await api.post('/paquetes', paqueteData);
        return response.data;
    },

    actualizarEstado: async (id, nuevoEstado) => {
        const response = await api.put(`/paquetes/${id}/estado`, null, {
            params: { estado: nuevoEstado }
        });
        return response.data;
    }
};