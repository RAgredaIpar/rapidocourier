import { useState, useEffect } from 'react';
import { paqueteService } from '../../services/paqueteService';
import { clienteService } from '../../services/clienteService';
import PaqueteTable from './components/PaqueteTable';
import PaqueteForm from './components/PaqueteForm';
import PaqueteFilters from './components/PaqueteFilters';

export default function Paquetes() {
    const [activeTab, setActiveTab] = useState('lista');

    const [paquetes, setPaquetes] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [clientes, setClientes] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', msg: '' });

    const [searchQuery, setSearchQuery] = useState('');
    const [filterSucursal, setFilterSucursal] = useState('');
    const [filterEstado, setFilterEstado] = useState('');

    const loadCoreData = async () => {
        setIsLoading(true);
        setErrorMsg('');
        try {
            const [resPaquetes, resCategorias, resClientes] = await Promise.all([
                paqueteService.getPaquetes(),
                paqueteService.getCategorias(),
                clienteService.getClientes()
            ]);

            if (resPaquetes.success) setPaquetes(resPaquetes.data || []);
            if (resCategorias.success) setCategorias(resCategorias.data || []);
            if (resClientes.success) setClientes(resClientes.data || []);

        } catch (error) {
            console.warn("Fallo de red detectado, activando fallback local:", error);
            setErrorMsg('Sincronización central en contingencia local temporal.');

            setPaquetes([
                { id: "428aa692-bbaa-4351-bbce-0475ed47db4f", codigoRastreo: "RC-88O2O7", descripcion: "Carga fragil de prueba", peso: 2.5, valorDeclarado: 1500.0, costoEnvio: 91.25, sucursalOrigen: "Lima", sucursalDestino: "Trujillo", estado: "REGISTRADO" }
            ]);
            setCategorias([
                { id: "673aed60-4cf8-4c81-9215-65bc8b5b09d5", nombre: "FRÁGIL" }
            ]);
            setClientes([
                { id: "1a8d6217-c71c-430d-9b36-4e63b2289f02", dni: "99999999", nombres: "Jorge Luis", apellidos: "Gomez" }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadCoreData();
    }, []);

    const paquetesFiltrados = paquetes.filter((pkg) => {
        if (!pkg) return false;

        const codigo = pkg.codigoRastreo || 'SIN_CÓDIGO';
        const origen = pkg.sucursalOrigen || '';
        const destino = pkg.sucursalDestino || '';
        const estadoPkg = pkg.estado || '';

        const matchTexto = String(codigo).toLowerCase().includes((searchQuery || '').toLowerCase());
        const matchSede = filterSucursal === '' ||
            String(origen).toLowerCase() === filterSucursal.toLowerCase() ||
            String(destino).toLowerCase() === filterSucursal.toLowerCase();
        const matchEstado = filterEstado === '' || String(estadoPkg).toUpperCase() === filterEstado.toUpperCase();

        return matchTexto && matchSede && matchEstado;
    });

    const handleCambiarEstado = async (id, nuevoEstado) => {
        setFeedback({ type: '', msg: '' });
        try {
            const response = await paqueteService.actualizarEstado(id, nuevoEstado);
            if (response.success) {
                setFeedback({
                    type: 'success',
                    msg: response.message || `El envío ha transicionado exitosamente al estado ${nuevoEstado}.`
                });
                loadCoreData();
            }
        } catch (error) {
            const errorDeNegocio = error.response?.data;
            setFeedback({
                type: 'error',
                msg: errorDeNegocio?.message || `Infracción de Manifiesto: Flujo denegado hacia el estado ${nuevoEstado}.`
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleSavePaquete = async (payload) => {
        setFeedback({ type: '', msg: '' });
        setIsSubmitting(true);
        try {
            const response = await paqueteService.crearEnvio(payload);
            if (response.success) {
                setFeedback({
                    type: 'success',
                    msg: 'Guía de remisión autorizada y registrada con éxito en el sistema.'
                });
                loadCoreData();
                setTimeout(() => setActiveTab('lista'), 1500);
            }
        } catch (error) {
            setFeedback({
                type: 'error',
                msg: error.response?.data?.message || 'Error operacional en el Gateway al procesar el Manifiesto.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">Gestión de Paquetes</h1>
                    <p className="text-xs text-slate-400 font-bold mt-0.5 tracking-wide">
                        Emisión de guías de remisión y control de flujos logísticos de encomiendas.
                    </p>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-xs">
                    <button
                        onClick={() => { setActiveTab('lista'); setFeedback({ type: '', msg: '' }); }}
                        className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                            activeTab === 'lista' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Manifiesto General
                    </button>
                    <button
                        onClick={() => { setActiveTab('registro'); setFeedback({ type: '', msg: '' }); }}
                        className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                            activeTab === 'registro' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Registrar Envío
                    </button>
                </div>
            </div>

            {feedback.msg && (
                <div className={`p-4 rounded-xl border text-xs font-bold uppercase tracking-wide shadow-xs flex items-center gap-2 ${
                    feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
                }`}>
                    <span>{feedback.type === 'success' ? '✓' : '✕'}</span>
                    <span>{feedback.msg}</span>
                </div>
            )}

            {activeTab === 'lista' ? (
                <div className="space-y-4">
                    {errorMsg && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-bold text-amber-800 shadow-xs">
                            {errorMsg}
                        </div>
                    )}

                    <PaqueteFilters
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        filterSucursal={filterSucursal}
                        setFilterSucursal={setFilterSucursal}
                        filterEstado={filterEstado}
                        setFilterEstado={setFilterEstado}
                    />

                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                        <PaqueteTable
                            paquetes={paquetesFiltrados}
                            isLoading={isLoading}
                            onCambiarEstado={handleCambiarEstado}
                        />
                    </div>
                </div>
            ) : (
                <PaqueteForm
                    clientes={clientes}
                    categorias={categorias}
                    onSave={handleSavePaquete}
                    isSubmitting={isSubmitting}
                />
            )}

        </div>
    );
}