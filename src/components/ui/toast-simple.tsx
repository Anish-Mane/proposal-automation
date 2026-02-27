'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const toast = useCallback((message: string, type: ToastType = 'info') => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        // Errors stay for 5s, success/info for 3s
        const duration = type === 'error' ? 5000 : 3000;
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
    }, []);

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={cn(
                            "pointer-events-auto min-w-[300px] p-4 rounded-lg shadow-lg border backdrop-blur-md flex items-center justify-between gap-3 animate-in slide-in-from-right-full duration-300",
                            t.type === 'success' && "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
                            t.type === 'error' && "bg-red-500/10 border-red-500/20 text-red-400",
                            t.type === 'info' && "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                        )}
                    >
                        <div className="flex items-center gap-2">
                            {t.type === 'success' && <CheckCircle className="w-4 h-4" />}
                            {t.type === 'error' && <AlertCircle className="w-4 h-4" />}
                            {t.type === 'info' && <Info className="w-4 h-4" />}
                            <span className="text-sm font-medium">{t.message}</span>
                        </div>
                        <button
                            onClick={() => removeToast(t.id)}
                            className="hover:bg-white/10 rounded-full p-1 transition-colors"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}
