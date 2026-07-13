import { useState } from 'react';
import { usuarioService } from '../../services/usuarioService';
import UsuarioTable from './components/UsuarioTable';
import UsuarioForm from './components/UsuarioForm';

export default function Usuarios() {
    const [activeTab, setActiveTab] = useState('lista');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', msg: '' });

    const [usuarios, setUsuarios] = useState([
        { nombre: "Rodrigo Agreda", email: "rodrigo123@gmail.com", role: "ADMIN" },
        { nombre: "Natalia Prado", email: "natalia@gmail.com", role: "CLIENTE" }
    ]);

    const handleSaveUsuario = async (payload) => {
        setFeedback({ type: '', msg: '' });
        setIsSubmitting(true);
        try {
            const response = await usuarioService.registrarUsuario(payload);

            if (response.success || response) {
                setFeedback({
                    type: 'success',
                    msg: 'Colaborador incorporado con éxito. Credenciales autorizadas en el microservicio de seguridad.'
                });

                setUsuarios([...usuarios, { nombre: payload.nombre, email: payload.email, role: payload.role }]);

                setTimeout(() => setActiveTab('lista'), 1500);
            }
        } catch (error) {
            setFeedback({
                type: 'error',
                msg: error.response?.data?.message || 'Error de procesamiento. Asegúrese de que el correo electrónico ingresado no exista.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">Control de Usuarios</h1>
                    <p className="text-xs text-slate-400 font-bold mt-0.5 tracking-wide">
                        Consola de Alta Seguridad. Gestión de credenciales y roles para el personal corporativo.
                    </p>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-xs">
                    <button
                        onClick={() => { setActiveTab('lista'); setFeedback({ type: '', msg: '' }); }}
                        className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                            activeTab === 'lista' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Lista de Personal
                    </button>
                    <button
                        onClick={() => { setActiveTab('registro'); setFeedback({ type: '', msg: '' }); }}
                        className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                            activeTab === 'registro' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Asignar Nueva Cuenta
                    </button>
                </div>
            </div>

            {activeTab === 'lista' ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <UsuarioTable usuarios={usuarios} />
                </div>
            ) : (
                <UsuarioForm
                    onSave={handleSaveUsuario}
                    isSubmitting={isSubmitting}
                    feedback={feedback}
                />
            )}

        </div>
    );
}