export default function TrackingTimeline({ eventos }) {

    const getStatusColor = (estado) => {
        const est = String(estado || '').toUpperCase();
        if (est === 'REGISTRADO') return 'bg-blue-500 text-white';
        if (est === 'EN_ALMACEN') return 'bg-purple-500 text-white';
        if (est === 'EN_RUTA') return 'bg-amber-500 text-white';
        if (est === 'ENTREGADO') return 'bg-emerald-500 text-white';
        return 'bg-red-500 text-white';
    };

    if (!eventos || eventos.length === 0) {
        return (
            <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-xs text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Ingrese un ID válido para desplegar la traza logística.
                </p>
            </div>
        );
    }

    const eventosOrdenados = [...eventos].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block border-b border-slate-100 pb-2">
        Historial de Tránsito Cronológico
      </span>

            <div className="relative border-l-2 border-slate-100 ml-3 pl-6 space-y-6">
                {eventosOrdenados.map((evento) => {
                    const fechaFormateada = evento.createdAt
                        ? new Date(evento.createdAt).toLocaleString('es-PE')
                        : 'Fecha no registrada';

                    return (
                        <div key={evento.id} className="relative group">
                            <span className={`absolute -left-[31px] top-0.5 flex h-4 w-4 rounded-full items-center justify-center ring-4 ring-white ${getStatusColor(evento.estado)}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
              </span>

                            <div className="space-y-1">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-xs font-black text-slate-950 uppercase tracking-wide bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/60 inline-block w-fit">
                    {String(evento.estado).replace('_', ' ')}
                  </span>
                                    <span className="text-[10px] font-bold text-slate-400">{fechaFormateada}</span>
                                </div>

                                <p className="text-xs font-black text-slate-800">
                                    📍 {evento.ubicacionActual || 'Sede en tránsito'}
                                </p>

                                {evento.observacion && (
                                    <p className="text-[11px] text-slate-500 font-medium bg-slate-50/60 p-2.5 rounded-xl border border-slate-100 italic">
                                        "{evento.observacion}"
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}