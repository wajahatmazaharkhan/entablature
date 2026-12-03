import * as React from 'react';
import MuiAlert from '@mui/material/Alert';
import type { AlertProps as MuiAlertProps } from '@mui/material/Alert';
import Box from '@mui/material/Box';

import { cn } from '@/lib/utils';

type AlertVariant = 'default' | 'destructive' | null | undefined;

/**
 * MUI-backed alert preserving the original shadcn sub-component API:
 * Alert (variant: default | destructive), AlertTitle, AlertDescription,
 * AlertAction.
 */
function Alert({
    className,
    variant,
    children,
    ...props
}: Omit<MuiAlertProps, 'variant' | 'severity' | 'icon'> & { variant?: AlertVariant }) {
    const severity = variant === 'destructive' ? 'error' : 'info';

    return (
        <MuiAlert
            data-slot="alert"
            severity={severity}
            variant="standard"
            icon={false}
            className={cn(className)}
            {...props}
        >
            {children}
        </MuiAlert>
    );
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <Box
            data-slot="alert-title"
            component="div"
            className={className}
            sx={{
                fontSize: '0.9375rem',
                fontWeight: 600,
                lineHeight: 1.45,
                mb: 0.5,
                '& a': { textDecoration: 'underline', textUnderlineOffset: 3 },
            }}
            {...props}
        />
    );
}

function AlertDescription({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="alert-description"
            className={cn(className)}
            {...props}
        />
    );
}

function AlertAction({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="alert-action"
            className={className}
            {...props}
        />
    );
}

export { Alert, AlertTitle, AlertDescription, AlertAction };
