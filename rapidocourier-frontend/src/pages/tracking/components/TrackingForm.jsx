import { useState } from 'react';

export default function TrackingForm({ paqueteId, onEventAdded, isSubmitting }) {
    const [estado, setEstado] = useState('EN_ALMACEN');
    const [ubicacionActual, setUbicacionActual] = useState('');
    const [observacion, setObservacion] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!paqueteId) return;

        onEventAdded({
            paqueteId,
            estado,
            ubicacionActual,
            observacion
        });

        setUbicacionActual('');
        setObservacion('');
    };

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-2">
                <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Registrar Evento de Control</h2>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    Añada un hito logístico para la guía activa en el sistema.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Siguiente Estado de Tracking</label>
                    <select
                        value={estado}
                        onChange={(e) => setEstado(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/50"
                        required
                    >
                        <option value="REGISTRADO">REGISTRADO</option>
                        <option value="EN_ALMACEN">EN ALMACÉN</option>
                        <option value="EN_RUTA">EN RUTA</option>
                        <option value="ENTREGADO">ENTREGADO</option>
                        <option value="CANCELADO">CANCELADO</option>
                    </select>
                </div>

                <div>
                    <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Ubicación Física Actual</label>
                    <input
                        type="text"
                        value={ubicacionActual}
                        onChange={(e) => setUbicacionActual(e.target.value)}
                        placeholder="Ej: Almacén Central Terrestre Trujillo"
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                        required
                    />
                </div>

                <div>
                    <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Observaciones del Manifiesto</label>
                    <textarea
                        rows="2"
                        value={observacion}
                        onChange={(e) => setObservacion(e.target.value)}
                        placeholder="Detalles sobre las condiciones de la carga o despacho..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                        required
                    />
                </div>

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto inline-flex justify-center rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 focus:outline-none"
                    >
                        {isSubmitting ? 'Registrando...' : 'Actualizar Estado'}
                    </button>
                </div>
            </form>
        </div>
    );
}