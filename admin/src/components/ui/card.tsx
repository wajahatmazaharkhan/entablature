import * as React from 'react';
import MuiCard from '@mui/material/Card';

import { cn } from '@/lib/utils';

function Card({
    className,
    size = 'default',
    ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
    return (
        <MuiCard
            data-slot="card"
            data-size={size}
            className={cn(className)}
            elevation={0}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: size === 'sm' ? 1.5 : 2,
                py: size === 'sm' ? 1.5 : 2,
                fontSize: '0.8125rem',
                overflow: 'hidden',
            }}
            {...(props as React.ComponentProps<typeof MuiCard>)}
        />
    );
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-header"
            className={cn(className)}
            style={{
                display: 'grid',
                alignItems: 'start',
                gap: 4,
                padding: '0 16px',
            }}
            {...props}
        />
    );
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-title"
            className={cn(className)}
            style={{
                fontSize: '0.9375rem',
                fontWeight: 600,
                lineHeight: 1.4,
                letterSpacing: '-0.01em',
                color: '#0f172a',
            }}
            {...props}
        />
    );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-description"
            className={cn(className)}
            style={{ fontSize: '0.8125rem', color: '#64748b' }}
            {...props}
        />
    );
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-action"
            className={cn(className)}
            style={{ position: 'absolute', top: 16, right: 16 }}
            {...props}
        />
    );
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-content"
            className={cn(className)}
            style={{ padding: '4px 16px 8px' }}
            {...props}
        />
    );
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-footer"
            className={cn(className)}
            style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0 16px 16px',
            }}
            {...props}
        />
    );
}

export {
    Card,
    CardHeader,
    CardFooter,
    CardTitle,
    CardAction,
    CardDescription,
    CardContent,
};
