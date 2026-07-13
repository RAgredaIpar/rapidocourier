export default function KpiCards({ paquetes, clientes }) {
    const totalPaquetes = paquetes.length;

    const pedidosEnEspera = paquetes.filter(
        (p) => String(p?.estado).toUpperCase() === 'REGISTRADO'
    ).length;

    const pedidosEnProceso = paquetes.filter((p) => {
        const est = String(p?.estado).toUpperCase();
        return est === 'EN_TRANSITO' || est === 'EN_ALMACEN' || est === 'EN_RUTA';
    }).length;

    const totalClientes = clientes.length;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Encomiendas</p>
                <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-black text-slate-900 tracking-tight">{totalPaquetes}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Guías</span>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow border-l-4 border-l-blue-500">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pedidos Registrados</p>
                <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-black text-blue-600 tracking-tight">{pedidosEnEspera}</span>
                    <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider bg-blue-50 px-1.5 py-0.5 rounded">Espera</span>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow border-l-4 border-l-amber-500">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pedidos en Proceso</p>
                <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-black text-amber-600 tracking-tight">{pedidosEnProceso}</span>
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider bg-amber-50 px-1.5 py-0.5 rounded">En Almacén / Ruta</span>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow border-l-4 border-l-emerald-500">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clientes en Sistema</p>
                <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-2xl font-black text-emerald-600 tracking-tight">{totalClientes}</span>
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider bg-emerald-50 px-1.5 py-0.5 rounded">Validados</span>
                </div>
            </div>

        </div>
    );
}