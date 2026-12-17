export default function ClienteTable({ clientes, isLoading }) {
    if (isLoading) {
        return (
            <div className="py-20 text-center space-y-2">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent mx-auto"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Consultando Registros...</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                <tr className="border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 bg-slate-50/70 tracking-widest">
                    <th className="px-6 py-4">Documento DNI</th>
                    <th className="px-6 py-4">Ciudadano (Mapeado RENIEC)</th>
                    <th className="px-6 py-4">Contacto Directo</th>
                    <th className="px-6 py-4">Direcciones Registradas / Referencias</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-600">
                {clientes.length === 0 ? (
                    <tr>
                        <td colSpan="4" className="px-6 py-16 text-center text-xs font-black text-slate-400 uppercase tracking-widest">
                            No existen registros de ciudadanos en este momento.
                        </td>
                    </tr>
                ) : (
                    clientes.map((cliente) => {
                        const nombreCompleto = cliente.nombres && cliente.apellidos
                            ? `${cliente.nombres} ${cliente.apellidos}`
                            : 'Procesando consulta RENIEC...';

                        return (
                            <tr key={cliente.id} className="hover:bg-slate-50/40 transition-colors duration-100">
                                <td className="px-6 py-4.5 text-slate-900 font-mono text-sm tracking-tight">{cliente.dni}</td>
                                <td className="px-6 py-4.5 uppercase text-slate-800 font-black tracking-wide">
                                    {nombreCompleto}
                                </td>
                                <td className="px-6 py-4.5">
                                    <div className="text-slate-700">{cliente.telefono}</div>
                                    <div className="text-[10px] text-slate-400 font-semibold lowercase mt-0.5">{cliente.email}</div>
                                </td>
                                <td className="px-6 py-4.5 max-w-sm">
                                    {cliente.direcciones && cliente.direcciones.length > 0 ? (
                                        <div className="space-y-2">
                                            {cliente.direcciones.map((dir) => (
                                                <div key={dir.id || Math.random()} className="text-[11px] text-slate-500 font-medium leading-relaxed">
                                                    <div className="flex items-start gap-1">
                                                        <svg className="h-3.5 w-3.5 text-indigo-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                        <div>
                                                            <span className="font-bold text-slate-700 uppercase">{dir.ciudad}:</span> {dir.calle}
                                                            {dir.referencia && (
                                                                <span className="text-[10px] text-slate-400 block font-semibold italic mt-0.5">Ref: {dir.referencia}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-slate-400 italic font-medium">Sin direcciones vinculadas</span>
                                    )}
                                </td>
                            </tr>
                        );
                    })
                )}
                </tbody>
            </table>
        </div>
    );
}