export default function UsuarioTable({ usuarios }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                <tr className="border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 bg-slate-50/70 tracking-widest">
                    <th className="px-6 py-4">Colaborador / Nombre</th>
                    <th className="px-6 py-4">Correo Electrónico</th>
                    <th className="px-6 py-4">Rol de Sistema</th>
                    <th className="px-6 py-4">Estado de Cuenta</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-600">
                {usuarios.map((usuario) => (
                    <tr key={usuario.id || usuario.email} className="hover:bg-slate-50/40 transition-colors duration-100">
                        <td className="px-6 py-4.5 flex items-center space-x-3">
                            <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs uppercase">
                                {usuario.nombre ? usuario.nombre.substring(0, 2) : 'OP'}
                            </div>
                            <span className="font-black text-slate-900 uppercase tracking-wide">
                  {usuario.nombre || 'Operador del Sistema'}
                </span>
                        </td>
                        <td className="px-6 py-4.5 font-mono text-slate-500 font-semibold">{usuario.email}</td>
                        <td className="px-6 py-4.5">
                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-black tracking-wider border uppercase ${
                    String(usuario.role).toUpperCase() === 'ADMIN'
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : String(usuario.role).toUpperCase() === 'OPERADOR'
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}>
                  {usuario.role}
                </span>
                        </td>
                        <td className="px-6 py-4.5">
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                  ACTIVO
                </span>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}