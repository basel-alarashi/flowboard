import AlertIcon from "./AlertIcon";
import '../styles/alert.css';
import HeaderIconButton from "../../layouts/components/HeaderIconButton";
import { CloseIcon } from "../../assets/Icons";

type AlertProps = {
    type: 'success' | 'error' | 'warning' | 'info',
    message: string,
    open: boolean,
    close: () => void,
    pause: () => void,
    unPause: () => void
};

const Alert = ({ type, message, open, close, pause, unPause }: AlertProps) => {
    return (
        <div className='alert-wrapper' style={{
            opacity: Number(open),
            transform: `translate(-50%, ${open ? 'var(--padding-3)' : '-100%'})`
        }} onMouseEnter={pause}
            onMouseLeave={unPause}>
            <div className='alert-content'>
                <AlertIcon type={type} />
                <span>{message}</span>
                <HeaderIconButton
                    title='close'
                    icon={<CloseIcon style={{ width: 20, height: 20 }} />}
                    onClick={close} />
            </div>
        </div>
    );
};

export default Alert;