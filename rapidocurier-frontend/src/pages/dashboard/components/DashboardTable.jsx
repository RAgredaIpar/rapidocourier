export default function DashboardTable({ paquetesFiltrados }) {

    const drawStatusBadge = (estado) => {
        const estadoString = String(estado || '').toUpperCase();
        if (estadoString === 'REGISTRADO') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200/60 px-2.5 py-1 text-xs font-bold text-blue-700 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
          REGISTRADO
        </span>
            );
        }
        if (estadoString === 'EN_ALMACEN') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 border border-purple-200/60 px-2.5 py-1 text-xs font-bold text-purple-700 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-500"></span>
          EN ALMACÉN
        </span>
            );
        }
        if (estadoString === 'EN_TRANSITO' || estadoString === 'EN_RUTA') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200/60 px-2.5 py-1 text-xs font-bold text-amber-700 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          EN TRÁNSITO
        </span>
            );
        }
        if (estadoString === 'ENTREGADO') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 text-xs font-bold text-emerald-700 shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
          ENTREGADO
        </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 border border-red-200/60 px-2.5 py-1 text-xs font-bold text-red-700 shadow-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500"></span>
                {estadoString || 'CANCELADO'}
      </span>
        );
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/40 flex justify-between items-center">
                <span className="text-xs font-black text-slate-900 uppercase tracking-wider">Manifiesto General de Carga</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white border border-slate-200 px-2 py-1 rounded-md">
          Registros Coincidentes: <span className="text-indigo-600 font-black">{paquetesFiltrados.length}</span>
        </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 bg-slate-50/70 tracking-widest">
                        <th className="px-6 py-4">Código Guía</th>
                        <th className="px-6 py-4">Manifiesto de Ruta</th>
                        <th className="px-6 py-4">Métricas de Encomienda</th>
                        <th className="px-6 py-4">Costos / Declarado</th>
                        <th className="px-6 py-4">Estado Actual</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-600">
                    {paquetesFiltrados.length === 0 ? (
                        <tr>
                            <td colSpan="5" className="px-6 py-16 text-center text-xs font-black text-slate-400 uppercase tracking-widest bg-slate-50/10">
                                Ningún registro logístico coincide con los filtros especificados.
                            </td>
                        </tr>
                    ) : (
                        paquetesFiltrados.map((pkg) => (
                            <tr key={pkg.id} className="hover:bg-slate-50/40 transition-colors duration-100">
                                <td className="px-6 py-4.5 font-black text-slate-900 text-sm tracking-tight">
                                    {pkg.codigoRastreo || 'SIN CÓDIGO'}
                                </td>
                                <td className="px-6 py-4.5 uppercase text-[11px] text-slate-500 tracking-wide">
                                    {pkg.sucursalOrigen || 'No especificada'} <span className="text-indigo-400 font-normal mx-1">➔</span> {pkg.sucursalDestino || 'No especificada'}
                                </td>
                                <td className="px-6 py-4.5 text-slate-500 font-medium">
                                    Peso Neto: <span className="text-slate-700 font-bold">{pkg.peso || pkg.pesoKg || 0} kg</span>
                                    <p className="text-[10px] text-slate-400 font-semibold truncate mt-0.5 max-w-[150px]">{pkg.descripcion}</p>
                                </td>
                                <td className="px-6 py-4.5 text-slate-500 font-medium">
                                    Envío: <span className="text-slate-700 font-bold">S/. {pkg.costoEnvio || 0}</span>
                                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Declara: S/. {pkg.valorDeclarado || 0}</p>
                                </td>
                                <td className="px-6 py-4.5">{drawStatusBadge(pkg.estado)}</td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}