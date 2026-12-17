import api from './api';

export const clienteService = {
    getClientes: async () => {
        const response = await api.get('/clientes');
        return response.data;
    },

    crearCliente: async (clienteData) => {
        const response = await api.post('/clientes', clienteData);
        return response.data;
    }
};