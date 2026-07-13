import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const userRoles = user?.roles || [];
    const isAdmin = userRoles.includes('ADMIN');

    const userInitials = user?.email ? user.email.substring(0, 2).toUpperCase() : 'OP';

    const navigationLinks = [
        {
            name: 'Panel de Control',
            path: '/',
            roles: ['ADMIN', 'OPERADOR', 'CLIENTE'],
            icon: (
                <svg className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            )
        },
        {
            name: 'Gestión de Clientes',
            path: '/clientes',
            roles: ['ADMIN', 'OPERADOR'],
            icon: (
                <svg className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 016 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            )
        },
        {
            name: 'Gestión de Paquetes',
            path: '/paquetes',
            roles: ['ADMIN', 'OPERADOR'],
            icon: (
                <svg className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4" />
                </svg>
            )
        },
        {
            name: 'Despacho y Tracking',
            path: '/tracking',
            roles: ['ADMIN', 'OPERADOR', 'CLIENTE'],
            icon: (
                <svg className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            )
        }
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-full w-64 flex-col bg-white text-slate-700 border-r border-slate-200/80 select-none">

            <div className="flex h-16 items-center px-6 bg-slate-50/60 border-b border-slate-200">
                <div className="flex items-center space-x-3">
                    <div className="flex h-9 w-9 items-center justify-center bg-indigo-600 rounded-xl font-extrabold text-white text-xs shadow-md shadow-indigo-600/20 tracking-wider">
                        RC
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-black tracking-wider text-slate-900 uppercase leading-none">RapidoCourier</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Consola Central</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
                <div className="space-y-1">
          <span className="px-4 text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">
            Navegación General
          </span>
                    <nav className="space-y-1">
                        {navigationLinks.map((link) => {
                            const hasAccess = link.roles.some((r) => userRoles.includes(r)) || userRoles.includes('ADMIN');
                            if (!hasAccess) return null;

                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`flex items-center space-x-3.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-100 border ${
                                        isActive
                                            ? 'bg-indigo-50 border-indigo-100 text-indigo-600 shadow-sm'
                                            : 'text-slate-500 border-transparent hover:bg-slate-50 hover:text-slate-800'
                                    }`}
                                >
                  <span className={`transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {link.icon}
                  </span>
                                    <span>{link.name}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {isAdmin && (
                    <div className="space-y-1">
            <span className="px-4 text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">
              Infraestructura
            </span>
                        <nav className="space-y-1">
                            <Link
                                to="/usuarios"
                                className={`flex items-center space-x-3.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-100 border ${
                                    location.pathname === '/usuarios'
                                        ? 'bg-indigo-50 border-indigo-100 text-indigo-600 shadow-sm'
                                        : 'text-slate-500 border-transparent hover:bg-slate-50 hover:text-slate-800'
                                }`}
                            >
                <span className={`transition-colors ${location.pathname === '/usuarios' ? 'text-indigo-600' : 'text-slate-400'}`}>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                                <span>Control de Usuarios</span>
                            </Link>
                        </nav>
                    </div>
                )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3.5">

                <div className="flex items-center space-x-3 px-1">
                    <div className="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0 border border-indigo-500">
                        {userInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                            {user?.email || 'anonimo@rapido.pe'}
                        </p>
                        <p className="text-[10px] font-bold text-indigo-600 tracking-wide uppercase mt-0.5">
                            {userRoles.join(' / ') || 'ADMIN'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 hover:bg-red-100/60 border border-red-200/60 rounded-xl transition-colors focus:outline-none"
                >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span>Cerrar Sesión</span>
                </button>

            </div>

        </div>
    );
}