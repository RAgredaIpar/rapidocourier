import { useState, useEffect } from 'react';
import api from '../../services/api';
import KpiCards from './components/KpiCards';
import DashboardFilters from './components/DashboardFilters';
import DashboardTable from './components/DashboardTable';

export default function Dashboard() {
    const [paquetes, setPaquetes] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    const [searchQuery, setSearchQuery] = useState('');
    const [filterSucursal, setFilterSucursal] = useState('');
    const [filterEstado, setFilterEstado] = useState('');

    useEffect(() => {
        const loadDashboardData = async () => {
            setIsLoading(true);
            setErrorMsg('');
            try {
                const [resPaquetes, resClientes] = await Promise.all([
                    api.get('/paquetes'),
                    api.get('/clientes')
                ]);

                if (resPaquetes.data?.success) setPaquetes(resPaquetes.data.data || []);
                if (resClientes.data?.success) setClientes(resClientes.data.data || []);

            } catch (error) {
                console.warn("Modo contingencia local activo: ", error);
                setErrorMsg('Conexión local activa. Desplegando panel operativo con datos de contingencia del sistema.');

                setPaquetes([
                    { id: 'p1', codigoRastreo: 'RC-88O2O7', sucursalOrigen: 'Lima', sucursalDestino: 'Trujillo', peso: 2.5, estado: 'REGISTRADO', valorDeclarado: 1500, costoEnvio: 91.25, descripcion: 'CARTAWWWWWWWWWWWWWWWWWWWWWW' }
                ]);
                setClientes([
                    { id: 'c1', dni: '72145896', nombres: 'Carlos Alberto', apellidos: 'Mendoza Flores', email: 'carlos.mendoza@gmail.com', telefono: '984512367' }
                ]);
            } finally {
                setIsLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    const paquetesFiltrados = paquetes.filter((pkg) => {
        if (!pkg) return false;

        const codigo = pkg.codigoRastreo || 'SIN_CODIGO';
        const origen = pkg.sucursalOrigen || '';
        const destino = pkg.sucursalDestino || '';
        const estadoPkg = pkg.estado || '';

        const matchTexto = String(codigo).toLowerCase().includes((searchQuery || '').toLowerCase());
        const matchSede = filterSucursal === '' ||
            String(origen).toLowerCase() === filterSucursal.toLowerCase() ||
            String(destino).toLowerCase() === filterSucursal.toLowerCase();
        const matchEstado = filterEstado === '' || String(estadoPkg).toUpperCase() === filterEstado.toUpperCase();

        return matchTexto && matchSede && matchEstado;
    });

    if (isLoading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <div className="text-center space-y-2">
                    <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent mx-auto"></div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Sincronizando Panel...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {errorMsg && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200/60 p-4 shadow-xs flex items-center space-x-3">
                    <span className="text-amber-500 font-bold text-sm">⚠️</span>
                    <div className="text-xs font-bold text-amber-800 tracking-wide uppercase">{errorMsg}</div>
                </div>
            )}

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">Panel de Control General</h1>
                <p className="text-xs text-slate-400 font-bold mt-0.5 tracking-wide">
                    Consola integrada de monitoreo. Control logístico de encomiendas interconectado en tiempo real.
                </p>
            </div>

            <KpiCards paquetes={paquetes} clientes={clientes} />

            <DashboardFilters
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterSucursal={filterSucursal}
                setFilterSucursal={setFilterSucursal}
                filterEstado={filterEstado}
                setFilterEstado={setFilterEstado}
            />

            <DashboardTable paquetesFiltrados={paquetesFiltrados} />

        </div>
    );
}