export default function PaqueteTable({ paquetes, isLoading, onCambiarEstado }) {

    const drawStatusBadge = (estado) => {
        const est = String(estado || '').toUpperCase();
        if (est === 'REGISTRADO') {
            return <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-700/10">REGISTRADO</span>;
        }
        if (est === 'EN_ALMACEN') {
            return <span className="inline-flex items-center rounded-md bg-purple-50 px-2 py-0.5 text-xs font-bold text-purple-700 ring-1 ring-inset ring-purple-700/10">EN ALMACÉN</span>;
        }
        if (est === 'EN_RUTA') {
            return <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 ring-1 ring-inset ring-amber-600/20">EN RUTA</span>;
        }
        if (est === 'ENTREGADO') {
            return <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-0.5 text-xs font-bold text-green-700 ring-1 ring-inset ring-green-600/20">ENTREGADO</span>;
        }
        return <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700 ring-1 ring-inset ring-red-600/10">CANCELADO</span>;
    };

    if (isLoading) {
        return (
            <div className="py-20 text-center space-y-2">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent mx-auto"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Sincronizando Manifiestos...</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                <tr className="border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 bg-slate-50/70 tracking-widest">
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Guía Tracking</th>
                    <th className="px-6 py-4">Manifiesto de Ruta</th>
                    <th className="px-6 py-4">Métricas / Descripción</th>
                    <th className="px-6 py-4">Costos Operativos</th>
                    <th className="px-6 py-4">Estado Vigente</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-600">
                {paquetes.length === 0 ? (
                    <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-slate-400 uppercase tracking-wider">
                            No existen paquetes registrados en este almacén.
                        </td>
                    </tr>
                ) : (
                    paquetes.map((pkg) => (
                        <tr key={pkg.id} className="hover:bg-slate-50/40 transition-colors duration-100">
                            <td className="px-6 py-4.5 font-black text-sm tracking-tight">
                                {pkg.id || 'SIN CÓDIGO'}
                            </td>
                            <td className="px-6 py-4.5 font-black text-slate-900 text-sm tracking-tight">
                                {pkg.codigoRastreo || 'SIN CÓDIGO'}
                            </td>
                            <td className="px-6 py-4.5 uppercase text-[11px] text-slate-500">
                                {pkg.sucursalOrigen} ➔ {pkg.sucursalDestino}
                            </td>
                            <td className="px-6 py-4.5 text-slate-500 font-medium">
                                Peso: <span className="text-slate-700 font-bold">{pkg.peso || pkg.pesoKg} kg</span>
                                <span className="block text-[10px] text-slate-400 font-semibold truncate max-w-[150px] mt-0.5">{pkg.descripcion}</span>
                            </td>
                            <td className="px-6 py-4.5 text-slate-500 font-medium">
                                Tarifa: <span className="text-emerald-600 font-bold">S/. {pkg.costoEnvio}</span>
                                <span className="block text-[10px] text-slate-400 font-semibold mt-0.5">Decl.: S/. {pkg.valorDeclarado}</span>
                            </td>
                            <td className="px-6 py-4.5">{drawStatusBadge(pkg.estado)}</td>
                        </tr>
                    ))
                )}
                </tbody>
            </table>
        </div>
    );
}