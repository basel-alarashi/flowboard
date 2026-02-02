import { createContext, useContext } from "react";

export type AlertState = {
    open: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    duration: number;
};

type AlertContextState = {
    info: (message: string, duration?: number) => void;
    success: (message: string, duration?: number) => void;
    warning: (message: string, duration?: number) => void;
    error: (message: string, duration?: number) => void;
};

export const AlertContext = createContext<AlertContextState | null>(null);

export const useAlert = () => useContext(AlertContext);