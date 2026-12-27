import Box from '@mui/material/Box';
import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

const badgeVariants = cva(
    'group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-none border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all',
    {
        variants: {
            variant: {
                default: 'bg-primary text-primary-foreground',
                secondary: 'bg-secondary text-secondary-foreground',
                destructive: 'bg-destructive/10 text-destructive',
                outline: 'border-border text-foreground',
                ghost: 'hover:bg-muted hover:text-muted-foreground',
                link: 'text-primary underline-offset-4 hover:underline',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];
export type { BadgeVariant };

/** MUI-visual badge that keeps the original shadcn API (`variant` values + className passthrough). */
function Badge({
    className,
    variant = 'default',
    children,
    ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
    const page = className ?? '';

    // Page-supplied utilities keep their original intent: only emit theme
    // styles for properties the page does not already control itself.
    const pageSetsBg = /(?:^|\s)bg-/.test(page);
    const pageSetsText = /(?:^|\s)text-/.test(page);
    const pageSetsPadding = /(?:^|\s)(p|px|py)-/.test(page);
    const pageSetsHeight = /(?:^|\s)h-/.test(page);
    const pageSetsFontWeight = /(?:^|\s)font-/.test(page);

    const variantColors: Record<string, Record<string, string>> = {
        default: { backgroundColor: '#4f46e5', color: '#ffffff' },
        secondary: { backgroundColor: '#f1f5f9', color: '#475569' },
        destructive: { backgroundColor: '#ffe4e6', color: '#be123c' },
        outline: {
            backgroundColor: '#ffffff',
            color: '#334155',
            border: '1px solid #cbd5e1',
        },
        ghost: { backgroundColor: 'transparent', color: '#64748b' },
        link: { backgroundColor: 'transparent', color: '#4f46e5' },
    };

    const colorStyles = variantColors[variant ?? 'default'];

    return (
        <Box
            component="span"
            data-slot="badge"
            className={className}
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
                overflow: 'hidden',
                flexShrink: 0,
                whiteSpace: 'nowrap',
                transition: 'all 150ms ease',
                fontSize: '0.75rem',
                lineHeight: 1.4,
                ...(pageSetsHeight ? {} : { height: 20 }),
                ...(pageSetsPadding ? {} : { py: 0.5, px: 2 }),
                ...(pageSetsFontWeight ? {} : { fontWeight: 500 }),
                ...(pageSetsText || pageSetsBg ? {} : colorStyles),
                '& > svg': { width: 12, height: 12, pointerEvents: 'none' },
            }}
            {...props}
        >
            {children}
        </Box>
    );
}

export { Badge, badgeVariants };
