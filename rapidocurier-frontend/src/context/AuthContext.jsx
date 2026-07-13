import { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

const decodeToken = (token) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(window.atob(base64));
    } catch (error) {
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            const decoded = decodeToken(token);
            if (decoded) {
                setUser({
                    email: decoded.sub,
                    roles: decoded.role ? [decoded.role] : (decoded.roles || []),
                });
            } else {
                logout();
            }
        }
        setLoading(false);
    }, [token]);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await authService.login(email, password);

            if (response.success && response.data?.token) {
                const jwtToken = response.data.token;

                localStorage.setItem('token', jwtToken);
                setToken(jwtToken);

                const decoded = decodeToken(jwtToken);
                setUser({
                    email: decoded.sub,
                    roles: decoded.role ? [decoded.role] : (decoded.roles || []),
                });

                return { success: true };
            }

            return { success: false, message: response.message || 'Error inesperado en el servidor' };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Credenciales incorrectas o error de conexión'
            };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};