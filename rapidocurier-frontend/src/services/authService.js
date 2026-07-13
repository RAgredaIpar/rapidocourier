import api from './api';

export const authService = {
    login: async (email, password) => {
        const response = await api.post('http://localhost:8080/api/v1/auth/login', { email, password });
        return response.data;
    },

};