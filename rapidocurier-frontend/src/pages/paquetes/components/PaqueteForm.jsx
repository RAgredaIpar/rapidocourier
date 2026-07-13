import { useState } from 'react';

export default function PaqueteForm({ clientes, categorias, onSave, isSubmitting }) {
    const [descripcion, setDescripcion] = useState('');
    const [pesoKg, setPesoKg] = useState('');
    const [valorDeclarado, setValorDeclarado] = useState('');
    const [sucursalOrigen, setSucursalOrigen] = useState('');
    const [sucursalDestino, setSucursalDestino] = useState('');
    const [remitenteId, setRemitenteId] = useState('');
    const [destinatarioId, setDestinatarioId] = useState('');
    const [selectedCategorias, setSelectedCategorias] = useState([]);

    const handleCategoriaToggle = (id) => {
        if (selectedCategorias.includes(id)) {
            setSelectedCategorias(selectedCategorias.filter(cId => cId !== id));
        } else {
            setSelectedCategorias([...selectedCategorias, id]);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            descripcion,
            pesoKg: parseFloat(pesoKg),
            valorDeclarado: parseFloat(valorDeclarado),
            sucursalOrigen,
            sucursalDestino,
            remitenteId,
            destinatarioId,
            categoriaIds: selectedCategorias
        });
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 max-w-3xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Cliente Remitente</label>
                        <select
                            value={remitenteId}
                            onChange={(e) => setRemitenteId(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        >
                            <option value="">Seleccione al remitente</option>
                            {clientes.map(c => (
                                <option key={c.id} value={c.id}>DNI: {c.dni} - {c.nombres} {c.apellidos}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Cliente Destinatario</label>
                        <select
                            value={destinatarioId}
                            onChange={(e) => setDestinatarioId(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        >
                            <option value="">Seleccione al destinatario</option>
                            {clientes.map(c => (
                                <option key={c.id} value={c.id}>DNI: {c.dni} - {c.nombres} {c.apellidos}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Sucursal de Origen</label>
                        <select
                            value={sucursalOrigen}
                            onChange={(e) => setSucursalOrigen(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        >
                            <option value="">Seleccione origen</option>
                            <option value="Lima">Lima</option>
                            <option value="Arequipa">Arequipa</option>
                            <option value="Cusco">Cusco</option>
                            <option value="Trujillo">Trujillo</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Sucursal de Destino</label>
                        <select
                            value={sucursalDestino}
                            onChange={(e) => setSucursalDestino(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        >
                            <option value="">Seleccione destino</option>
                            <option value="Lima">Lima</option>
                            <option value="Arequipa">Arequipa</option>
                            <option value="Cusco">Cusco</option>
                            <option value="Trujillo">Trujillo</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Peso de Carga (kg)</label>
                        <input
                            type="number"
                            step="0.01"
                            value={pesoKg}
                            onChange={(e) => setPesoKg(e.target.value)}
                            placeholder="Ej: 2.50"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Valor Declarado (S/.)</label>
                        <input
                            type="number"
                            step="0.01"
                            value={valorDeclarado}
                            onChange={(e) => setValorDeclarado(e.target.value)}
                            placeholder="Ej: 1500.00"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Descripción del Contenido</label>
                    <textarea
                        rows="2"
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                        placeholder="Indique las especificaciones físicas del paquete..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                        required
                    />
                </div>

                <div className="border-t border-slate-100 pt-4">
                    <span className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-wider">Categorías de Seguridad</span>
                    <div className="flex flex-wrap gap-2">
                        {categorias.map(cat => {
                            const isChecked = selectedCategorias.includes(cat.id);
                            return (
                                <button
                                    type="button"
                                    key={cat.id}
                                    onClick={() => handleCategoriaToggle(cat.id)}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all uppercase ${
                                        isChecked
                                            ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-xs'
                                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                    }`}
                                >
                                    {cat.nombre}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-indigo-700 transition-all focus:outline-none disabled:bg-indigo-400"
                    >
                        {isSubmitting ? 'Registrando...' : 'Generar Envío'}
                    </button>
                </div>

            </form>
        </div>
    );
}