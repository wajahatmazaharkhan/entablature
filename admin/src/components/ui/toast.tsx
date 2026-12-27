import * as React from 'react';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// =====================================================================
// Toast manager (module-level) — keeps the exact original public API:
//   toast.add({ type, description })   → show a toast
//   <Toaster />                        → renders the toast stack
// =====================================================================

type ToastType =
    'success' | 'error' | 'warning' | 'info' | 'loading' | (string & {});

interface ToastOptions {
    type?: ToastType;
    title?: React.ReactNode;
    description?: React.ReactNode;
    duration?: number;
}

interface ToastEntry extends ToastOptions {
    id: number;
}

let toastId = 0;
let entries: ToastEntry[] = [];
const listeners = new Set<() => void>();

function emit() {
    listeners.forEach((listener) => listener());
}

const toast = {
    add(options: ToastOptions = {}): number {
        toastId += 1;
        entries = [...entries, { ...options, id: toastId }];
        emit();
        return toastId;
    },
    remove(id?: number) {
        entries =
            typeof id === 'number'
                ? entries.filter((entry) => entry.id !== id)
                : [];
        emit();
    },
    dismiss(id?: number) {
        toast.remove(id);
    },
};

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function getSnapshot() {
    return entries;
}

// Kept for API parity with the previous implementation.
const createToastManager = () => toast;
const useToastManager = () =>
    React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

// =====================================================================
// Presentational pieces (kept exported for API parity)
// =====================================================================

type Severity = 'success' | 'error' | 'info' | 'warning';

function severityFor(type: ToastType | undefined): Severity {
    switch (type) {
        case 'success':
            return 'success';
        case 'error':
            return 'error';
        case 'warning':
            return 'warning';
        case 'loading':
            return 'info';
        case 'info':
        default:
            return 'info';
    }
}

function ToastProvider({ children }: { children?: React.ReactNode }) {
    return <>{children}</>;
}

function ToastPortal({ children }: { children?: React.ReactNode }) {
    return <>{children}</>;
}

function ToastViewport({ children }: { children?: React.ReactNode }) {
    return <>{children}</>;
}

function ToastContent({ children, ...props }: React.ComponentProps<'div'>) {
    return <div {...props}>{children}</div>;
}

function ToastTitle({ children, ...props }: React.ComponentProps<'div'>) {
    return (
        <div style={{ fontWeight: 600 }} {...props}>
            {children}
        </div>
    );
}

function ToastDescription({ children, ...props }: React.ComponentProps<'div'>) {
    return <div {...props}>{children}</div>;
}

function ToastClose(props: React.ComponentProps<'button'>) {
    return <button type="button" {...props} />;
}

function ToastAction({ children, ...props }: React.ComponentProps<'button'>) {
    return <button type="button" {...props} />;
}

function Toast({ children, ...props }: React.ComponentProps<'div'>) {
    return <div {...props}>{children}</div>;
}

// =====================================================================
// Toaster — renders the stacked MUI snackbars
// =====================================================================

function Toaster({
    children,
    ..._props
}: {
    children?: React.ReactNode;
    toastManager?: unknown;
    [key: string]: unknown;
}) {
    const items = useSyncToasts();
    const defaultDuration = 5000;

    return (
        <>
            {children}
            {items.map((entry, index) => {
                const severity = severityFor(entry.type);
                const autoHideDuration =
                    entry.duration ??
                    (entry.type === 'loading' ? null : defaultDuration);

                return (
                    <Snackbar
                        key={entry.id}
                        open
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                        }}
                        autoHideDuration={autoHideDuration}
                        onClose={() => toast.remove(entry.id)}
                        sx={{ bottom: `${16 + index * 76}px !important` }}
                    >
                        <MuiAlert
                            severity={severity}
                            variant="filled"
                            onClose={() => toast.remove(entry.id)}
                            icon={
                                entry.type === 'loading' ? (
                                    <CircularProgress
                                        size={18}
                                        color="inherit"
                                    />
                                ) : undefined
                            }
                            sx={{ width: '100%', alignItems: 'center' }}
                        >
                            {entry.title}
                            {entry.description}
                        </MuiAlert>
                    </Snackbar>
                );
            })}
        </>
    );
}

function useSyncToasts() {
    const [items, setItems] = React.useState<ToastEntry[]>(getSnapshot);
    React.useEffect(() => subscribe(() => setItems(getSnapshot())), []);
    return items;
}

export {
    Toaster,
    Toast,
    ToastAction,
    ToastClose,
    ToastContent,
    ToastDescription,
    ToastPortal,
    ToastProvider,
    ToastTitle,
    ToastViewport,
    createToastManager,
    toast,
    useToastManager,
};
