export default function DashboardFilters({
                                             searchQuery,
                                             setSearchQuery,
                                             filterSucursal,
                                             setFilterSucursal,
                                             filterEstado,
                                             setFilterEstado
                                         }) {
    return (
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
        Herramientas de Búsqueda Predictiva
      </span>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Código de Guía</label>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Ej: RC-88O2O7"
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/50 font-semibold shadow-xs"
                    />
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Sucursal Origen / Destino</label>
                    <select
                        value={filterSucursal}
                        onChange={(e) => setFilterSucursal(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/50 font-bold shadow-xs cursor-pointer"
                    >
                        <option value="">Todas las sedes operativas</option>
                        <option value="Lima">Lima</option>
                        <option value="Arequipa">Arequipa</option>
                        <option value="Cusco">Cusco</option>
                        <option value="Trujillo">Trujillo</option>
                    </select>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Estado Logístico</label>
                    <select
                        value={filterEstado}
                        onChange={(e) => setFilterEstado(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/50 font-bold shadow-xs cursor-pointer"
                    >
                        <option value="">Todos los estados de carga</option>
                        <option value="REGISTRADO">REGISTRADO</option>
                        <option value="EN_ALMACEN">EN ALMACÉN</option>
                        <option value="EN_RUTA">EN RUTA</option>
                        <option value="ENTREGADO">ENTREGADO</option>
                        <option value="CANCELADO">CANCELADO</option>
                    </select>
                </div>

            </div>
        </div>
    );
}