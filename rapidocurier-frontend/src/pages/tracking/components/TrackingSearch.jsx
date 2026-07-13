import { useState } from 'react';

export default function TrackingSearch({ onSearch, isLoading }) {
    const [codigoInput, setCodigoInput] = useState('');

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (codigoInput.trim()) {
            onSearch(codigoInput.trim());
        }
    };

    return (
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <form onSubmit={handleFormSubmit} className="space-y-3">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Localizador del Paquete (UUID de Guía)
                </label>
                <div className="flex gap-3">
                    <input
                        type="text"
                        value={codigoInput}
                        onChange={(e) => setCodigoInput(e.target.value)}
                        placeholder="Ingrese el ID del paquete (Ej: c4a347b1-...)"
                        className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/50 shadow-xs"
                        required
                    />
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-700 disabled:bg-indigo-400 focus:outline-none transition-colors"
                    >
                        {isLoading ? 'Buscando...' : 'Rastrear'}
                    </button>
                </div>
            </form>
        </div>
    );
}