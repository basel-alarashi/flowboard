import { ErrorIcon, SuccessIcon, WarningIcon } from '../../assets/Icons';

const AlertIcon = ({ type }: { type: string }) => {
    switch (type) {
        case 'error':
            return <ErrorIcon style={{ color: 'var(--secondary-red)' }} />;
        case 'success':
            return <SuccessIcon style={{ color: 'var(--secondary-green)' }} />;
        case 'warning':
            return <WarningIcon style={{ color: 'var(--secondary-yellow)' }} />;
        default:
            return <WarningIcon style={{ color: 'var(--secondary-blue-b)' }} />;
    }
};

export default AlertIcon;