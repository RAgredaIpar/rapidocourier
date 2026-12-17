import api from './api';

export const trackingService = {
    getHistorial: async (paqueteId) => {
        const response = await api.get(`/tracking/paquete/${paqueteId}`);
        return response.data;
    },

    registrarEvento: async (trackingData) => {
        const response = await api.post('/tracking', trackingData);
        return response.data;
    }
};