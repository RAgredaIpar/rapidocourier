import { useState } from 'react';

export default function ClienteForm({ onSave, isSubmitting, feedback }) {
    const [dni, setDni] = useState('');
    const [email, setEmail] = useState('');
    const [telefono, setTelefono] = useState('');
    const [direcciones, setDirecciones] = useState([
        { calle: '', ciudad: '', codigoPostal: '' }
    ]);

    const handleAddDireccion = () => {
        setDirecciones([...direcciones, { calle: '', ciudad: '', codigoPostal: '' }]);
    };

    const handleRemoveDireccion = (index) => {
        if (direcciones.length === 1) return;
        setDirecciones(direcciones.filter((_, i) => i !== index));
    };

    const handleDireccionFieldChange = (index, field, value) => {
        const updated = [...direcciones];
        updated[index][field] = value;
        setDirecciones(updated);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ dni, email, telefono, direcciones });
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-100 pb-4 mb-6">
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">Alta de Nuevo Cliente</h2>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                    El sistema autocompletará el nombre invocando al FeignClient de la RENIEC en el servidor central.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {feedback.msg && (
                    <div className={`p-4 rounded-xl border text-xs font-bold uppercase tracking-wide flex items-center gap-2 ${
                        feedback.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                    }`}>
                        <span>{feedback.type === 'success' ? '✓' : '✕'}</span>
                        <span>{feedback.msg}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Número de DNI</label>
                        <input
                            type="text"
                            maxLength={8}
                            value={dni}
                            onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
                            placeholder="8 dígitos obligatorios"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Teléfono Celular</label>
                        <input
                            type="text"
                            value={telefono}
                            onChange={(e) => setTelefono(e.target.value)}
                            placeholder="Ej: 968541231"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Email Corporativo</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="cliente@rapidocourier.pe"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        />
                    </div>
                </div>

                <div className="border-t border-slate-100 pt-5 space-y-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Arreglo de Direcciones</h3>
                            <p className="text-[10px] text-slate-400 font-semibold">Agregue las sucursales de destino requeridas por el remitente[cite: 1].</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleAddDireccion}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors"
                        >
                            <span>+ Agregar Fila</span>
                        </button>
                    </div>

                    <div className="space-y-3">
                        {direcciones.map((direccion, index) => (
                            <div
                                key={index}
                                className="grid grid-cols-1 gap-3 sm:grid-cols-12 bg-slate-50/50 p-4 rounded-xl border border-slate-200/60 items-end"
                            >
                                <div className="sm:col-span-6">
                                    <label className="block text-[9px] font-black text-slate-400 mb-1 uppercase tracking-wider">Calle / Avenida / Número</label>
                                    <input
                                        type="text"
                                        value={direccion.calle}
                                        onChange={(e) => handleDireccionFieldChange(index, 'calle', e.target.value)}
                                        placeholder="Ej: Jr. Larco 123"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white focus:border-indigo-500 focus:outline-none"
                                        required
                                    />
                                </div>

                                <div className="sm:col-span-3">
                                    <label className="block text-[9px] font-black text-slate-400 mb-1 uppercase tracking-wider">Ciudad / Sede</label>
                                    <input
                                        type="text"
                                        value={direccion.ciudad}
                                        onChange={(e) => handleDireccionFieldChange(index, 'ciudad', e.target.value)}
                                        placeholder="Ej: Lima o Trujillo"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white focus:border-indigo-500 focus:outline-none"
                                        required
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-[9px] font-black text-slate-400 mb-1 uppercase tracking-wider">Código Postal</label>
                                    <input
                                        type="text"
                                        value={direccion.codigoPostal}
                                        onChange={(e) => handleDireccionFieldChange(index, 'codigoPostal', e.target.value)}
                                        placeholder="Ej: 15074"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white focus:border-indigo-500 focus:outline-none"
                                        required
                                    />
                                </div>

                                <div className="sm:col-span-1 flex justify-center pb-0.5">
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveDireccion(index)}
                                        disabled={direcciones.length === 1}
                                        className="p-2 text-red-500 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-40 transition-colors focus:outline-none text-xs flex items-center justify-center h-8 w-8"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-indigo-600/10 transition-colors hover:bg-indigo-700 disabled:bg-indigo-400 focus:outline-none"
                    >
                        {isSubmitting ? 'Procesando en RENIEC...' : 'Inscribir Cliente'}
                    </button>
                </div>
            </form>
        </div>
    );
}