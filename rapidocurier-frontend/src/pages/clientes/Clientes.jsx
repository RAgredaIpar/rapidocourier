import { useState, useEffect } from 'react';
import { clienteService } from '../../services/clienteService';
import ClienteTable from './components/ClienteTable';
import ClienteForm from './components/ClienteForm';

export default function Clientes() {
    const [activeTab, setActiveTab] = useState('lista');
    const [clientes, setClientes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', msg: '' });

    const loadClientesFromApi = async () => {
        setIsLoading(true);
        setErrorMessage('');
        try {
            const response = await clienteService.getClientes();
            if (response.success) {
                setClientes(response.data || []);
            } else {
                setClientes([]);
            }
        } catch (error) {
            console.warn("Conexión en contingencia de desarrollo activa: ", error);
            setErrorMessage('No se pudo establecer comunicación con el microservicio de clientes. Mostrando registros de respaldo.');

            setClientes([
                {
                    id: "1a8d6217-c71c-430d-9b36-4e63b2289f02",
                    dni: "99999999",
                    nombres: "Jorge Luis",
                    apellidos: "Gomez Vasquez",
                    email: "jorge.gomez@rapidocourier.pe",
                    telefono: "968541231",
                    direcciones: [
                        { id: "d1", calle: "Jr. Larco 456", ciudad: "Lima", referencia: "Frente al parque central" },
                        { id: "d2", calle: "Av. España 1020", ciudad: "Trujillo", referencia: "Al costado del banco" }
                    ]
                }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadClientesFromApi();
    }, []);

    const handleSaveCliente = async (payload) => {
        setFeedback({ type: '', msg: '' });
        setIsSubmitting(true);

        try {
            const response = await clienteService.crearCliente(payload);
            if (response.success) {
                setFeedback({
                    type: 'success',
                    msg: response.message || 'El cliente ha sido inscrito con éxito. Datos validados mediante la API de RENIEC.'
                });

                loadClientesFromApi();
                setTimeout(() => setActiveTab('lista'), 1500);
            }
        } catch (error) {
            const serverError = error.response?.data;
            setFeedback({
                type: 'error',
                msg: serverError?.message || 'Error en la solicitud. Compruebe si el correo ya pertenece a otro cliente registrado.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">Gestión de Clientes</h1>
                    <p className="text-xs text-slate-400 font-bold mt-0.5 tracking-wide">
                        Administración central del padrón de remitentes y destinatarios corporativos homologados.
                    </p>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-xs">
                    <button
                        onClick={() => { setActiveTab('lista'); setFeedback({ type: '', msg: '' }); }}
                        className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                            activeTab === 'lista' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Ver Base de Datos
                    </button>
                    <button
                        onClick={() => { setActiveTab('registro'); setFeedback({ type: '', msg: '' }); }}
                        className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                            activeTab === 'registro' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Registrar Nuevo
                    </button>
                </div>
            </div>

            {activeTab === 'lista' ? (
                <div className="space-y-4">
                    {errorMessage && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-bold text-amber-800 shadow-xs">
                            ⚠️ {errorMessage}
                        </div>
                    )}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                        <ClienteTable clientes={clientes} isLoading={isLoading} />
                    </div>
                </div>
            ) : (
                <ClienteForm
                    onSave={handleSaveCliente}
                    isSubmitting={isSubmitting}
                    feedback={feedback}
                />
            )}

        </div>
    );
}