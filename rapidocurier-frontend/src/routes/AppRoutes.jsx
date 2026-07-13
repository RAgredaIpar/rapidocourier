import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import Login from '../pages/auth/Login';
import DashboardLayout from '../layouts/DashboardLayout';

import Dashboard from '../pages/dashboard/Dashboard';
import Clientes from '../pages/clientes/Clientes';
import Paquetes from '../pages/paquetes/Paquetes';
import Tracking from '../pages/tracking/Tracking';
import Usuarios from '../pages/usuarios/Usuarios';

const UsuariosTemporal = () => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 font-bold uppercase text-xs text-slate-400 tracking-wider">
        Módulo Administrativo de Usuarios (POST /auth/register)
    </div>
);

const router = createBrowserRouter([
    {
        path: '/login',
        element: <Login />,
    },

    {
        element: <ProtectedRoute allowedRoles={['ADMIN', 'OPERADOR', 'CLIENTE']} />,
        children: [
            {
                element: <DashboardLayout />,
                children: [
                    {
                        path: '/',
                        element: <Dashboard />
                    },
                    {
                        path: '/tracking',
                        element: <Tracking />
                    }
                ],
            },
        ],
    },

    {
        element: <ProtectedRoute allowedRoles={['ADMIN', 'OPERADOR']} />,
        children: [
            {
                element: <DashboardLayout />,
                children: [
                    {
                        path: '/clientes',
                        element: <Clientes />
                    },
                    {
                        path: '/paquetes',
                        element: <Paquetes />
                    }
                ],
            },
        ],
    },

    {
        element: <ProtectedRoute allowedRoles={['ADMIN']} />,
        children: [
            {
                element: <DashboardLayout />,
                children: [
                    { path: '/usuarios', element: <Usuarios /> }
                ],
            },
        ],
    },


    {
        path: '*',
        element: <Navigate to="/" replace />,
    },
]);

export function AppRoutes() {
    return <RouterProvider router={router} />;
}