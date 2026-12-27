import MuiButton from '@mui/material/Button';
import type { ButtonProps as MuiButtonProps } from '@mui/material/Button';
import { cn } from '@/lib/utils';

const buttonVariants = {
    default: { variant: 'contained' as const, color: 'primary' as const },
    outline: { variant: 'outlined' as const, color: 'primary' as const },
    secondary: { variant: 'contained' as const, color: 'secondary' as const },
    ghost: { variant: 'text' as const, color: 'primary' as const },
    destructive: { variant: 'contained' as const, color: 'error' as const },
    link: { variant: 'text' as const, color: 'primary' as const },
};

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize =
    'xs' | 'sm' | 'default' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg';

/**
 * MUI-backed button that keeps the original shadcn API
 * (`variant`: default | outline | secondary | ghost | destructive | link,
 *  `size`: xs | sm | default | lg | icon | icon-sm | icon-lg) so every
 * existing consumer keeps working unchanged.
 */
function Button({
    className,
    variant = 'default',
    size = 'default',
    children,
    sx,
    ...props
}: Omit<MuiButtonProps, 'variant' | 'color' | 'size'> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
}) {
    const mapped = buttonVariants[variant] ?? buttonVariants.default;

    const sizeSx: Record<ButtonSize, MuiButtonProps['sx']> = {
        xs: { minHeight: 26, fontSize: '0.75rem', py: 0.25, px: 1.25 },
        sm: undefined,
        default: undefined,
        lg: undefined,
        icon: {
            minWidth: 34,
            width: 34,
            height: 34,
            minHeight: 34,
            p: 0,
            borderRadius: '8px',
        },
        'icon-sm': {
            minWidth: 28,
            width: 28,
            height: 28,
            minHeight: 28,
            p: 0,
            borderRadius: 8,
        },
        'icon-lg': {
            minWidth: 40,
            width: 40,
            height: 40,
            minHeight: 40,
            p: 0,
            borderRadius: 10,
        },
    };

    const baseSx: MuiButtonProps['sx'] =
        variant === 'link'
            ? {
                  textDecoration: 'none',
                  minHeight: 'auto',
                  py: 0,
                  px: 0,
                  '&:hover': {
                      textDecoration: 'underline',
                      backgroundColor: 'transparent',
                  },
              }
            : undefined;

    const muiSize =
        size === 'lg'
            ? 'large'
            : size === 'sm' || size.startsWith('icon')
              ? 'small'
              : 'medium';

    return (
        <MuiButton
            data-slot="button"
            variant={mapped.variant}
            color={mapped.color}
            size={muiSize}
            className={cn(className)}
            sx={[
                sizeSx[size],
                baseSx,
                ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
            ]}
            disableElevation
            {...props}
        >
            {children}
        </MuiButton>
    );
}

export { Button, buttonVariants };
