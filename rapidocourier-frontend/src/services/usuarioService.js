import api from './api';

export const usuarioService = {
    registrarUsuario: async (usuarioData) => {
        const response = await api.post('/auth/register', usuarioData);
        return response.data;
    }
};