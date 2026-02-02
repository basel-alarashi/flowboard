import { useEffect, useState, type ReactNode } from 'react';
import Alert from '../../components/ui/Alert';
import { AlertContext, type AlertState } from '../alert.context';

const AlertProvider = ({ children }: { children: ReactNode }) => {
    const [alertState, setAlertState] = useState<AlertState>({
        open: false,
        message: '',
        type: 'info',
        duration: 3000
    });
    const [paused, setPaused] = useState<boolean>(false);

    useEffect(() => {
        if (!alertState.open || !alertState.duration || paused) return;

        const timer = setTimeout(
            () => setAlertState(prev => ({ ...prev, open: false })),
            alertState.duration
        );
        return () => clearTimeout(timer);
    }, [paused, alertState.duration, alertState.open]);

    const alert = (
        message: string,
        duration: AlertState['duration'] = 3000,
        type: AlertState['type'] = 'info') => setAlertState({
            open: true,
            message,
            type,
            duration
        });

    return (
        <AlertContext.Provider value={{
            info: alert,
            success: (message: string, duration: number = 3000) => alert(message, duration, 'success'),
            warning: (message: string, duration: number = 3000) => alert(message, duration, 'warning'),
            error: (message: string, duration: number = 3000) => alert(message, duration, 'error')
        }}>
            <Alert
                type={alertState.type}
                message={alertState.message}
                open={alertState.open}
                close={() => setAlertState(prev => ({ ...prev, open: false }))}
                pause={() => setPaused(true)}
                unPause={() => setPaused(false)} />
            {children}
        </AlertContext.Provider>
    );
};

export default AlertProvider;