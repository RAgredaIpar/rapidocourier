import { useState } from 'react';

export default function UsuarioForm({ onSave, isSubmitting, feedback }) {
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('OPERADOR');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ nombre, email, password, role });

        if (feedback.type === 'success') {
            setNombre('');
            setEmail('');
            setPassword('');
            setRole('OPERADOR');
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 max-w-2xl mx-auto">
            <div className="border-b border-slate-100 pb-4 mb-6">
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">Registrar Nuevo Colaborador</h2>
                <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                    Creación de credenciales de acceso. El rol asignado determinará de forma estricta los permisos dentro del API Gateway.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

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

                <div>
                    <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Nombre Completo del Personal</label>
                    <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej: Rodrigo Agreda"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                        required
                    />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Correo Electrónico Institucional</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="ejemplo@rapidocourier.pe"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Contraseña de Acceso</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/40"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-wider">Rol de Privilegios Administrativos</label>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none bg-slate-50/50 cursor-pointer"
                        required
                    >
                        <option value="OPERADOR">OPERADOR (Gestión Logística Ordinaria)</option>
                        <option value="ADMIN">ADMIN (Acceso Total e Infraestructura)</option>
                        <option value="CLIENTE">CLIENTE (Buscador Solo Lectura)</option>
                    </select>
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-100">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-700 disabled:bg-indigo-400 focus:outline-none transition-colors"
                    >
                        {isSubmitting ? 'Registrando Cuenta...' : 'Dar de Alta'}
                    </button>
                </div>

            </form>
        </div>
    );
}