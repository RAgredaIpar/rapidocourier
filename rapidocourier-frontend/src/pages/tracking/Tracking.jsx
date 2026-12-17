import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { trackingService } from '../../services/trackingService';
import TrackingSearch from './components/TrackingSearch';
import TrackingTimeline from './components/TrackingTimeline';
import TrackingForm from './components/TrackingForm';

export default function Tracking() {
    const { user } = useAuth();
    const userRoles = user?.roles || [];
    const canModify = userRoles.includes('ADMIN') || userRoles.includes('OPERADOR');

    const [activePaqueteId, setActivePaqueteId] = useState('');
    const [eventos, setEventos] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', msg: '' });

    const handleFetchHistory = async (paqueteId) => {
        setIsLoading(true);
        setFeedback({ type: '', msg: '' });
        setActivePaqueteId(paqueteId);
        try {
            const response = await trackingService.getHistorial(paqueteId);
            if (response.success) {
                setEventos(response.data || []);
            } else {
                setEventos([]);
            }
        } catch (error) {
            console.warn("Fallo de red en desarrollo, inyectando contingencia local:", error);
            setFeedback({
                type: 'error',
                msg: 'No se pudo recuperar el historial. Verifique si el ID del paquete es correcto.'
            });
            setEventos([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddNewEvent = async (eventPayload) => {
        setIsSubmitting(true);
        setFeedback({ type: '', msg: '' });
        try {
            const response = await trackingService.registrarEvento(eventPayload);
            if (response.success) {
                setFeedback({
                    type: 'success',
                    msg: response.message || 'Hito de tracking anexado y sincronizado con éxito.'
                });
                handleFetchHistory(activePaqueteId);
            }
        } catch (error) {
            setFeedback({
                type: 'error',
                msg: error.response?.data?.message || 'Error operacional en el Gateway al colgar el hito de tracking.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">Módulo de Despacho y Tracking</h1>
                <p className="text-xs text-slate-400 font-bold mt-0.5 tracking-wide">
                    Trazabilidad en tiempo real y auditoría cronológica del flujo de carga nacional.
                </p>
            </div>

            {feedback.msg && (
                <div className={`p-4 rounded-xl border text-xs font-bold uppercase tracking-wide shadow-xs ${
                    feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
                }`}>
                    {feedback.type === 'success' ? '✓ ' : '✕ '} {feedback.msg}
                </div>
            )}

            <TrackingSearch onSearch={handleFetchHistory} isLoading={isLoading} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                <div className={canModify && activePaqueteId ? 'lg:col-span-7 space-y-6' : 'lg:col-span-12 space-y-6'}>
                    <TrackingTimeline eventos={eventos} />
                </div>

                {canModify && activePaqueteId && (
                    <div className="lg:col-span-5">
                        <TrackingForm
                            paqueteId={activePaqueteId}
                            onEventAdded={handleAddNewEvent}
                            isSubmitting={isSubmitting}
                        />
                    </div>
                )}

            </div>

        </div>
    );
}