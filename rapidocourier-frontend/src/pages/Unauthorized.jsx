import { Link } from 'react-router-dom';

export default function Unauthorized() {
    return (
        <div className="flex h-screen flex-col items-center justify-center bg-slate-50 text-center">
            <h1 className="text-4xl font-bold text-red-600">403 - Acceso Denegado</h1>
            <p className="mt-2 text-gray-600">No tienes los permisos necesarios para ver esta sección.</p>
            <Link to="/" className="mt-4 text-indigo-600 underline">Volver al Dashboard</Link>
        </div>
    );
}