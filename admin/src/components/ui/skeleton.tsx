import MuiSkeleton from '@mui/material/Skeleton';
import type { SkeletonProps as MuiSkeletonProps } from '@mui/material/Skeleton';

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';

const MIN_WIDTH: Record<Breakpoint, number> = {
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1536,
};

/** Tailwind spacing unit (0.25rem = 4px) → px number. */
function toPx(value: string): number | undefined {
    if (value.startsWith('[')) {
        const raw = value.slice(1, -1);
        const px = Number.parseFloat(raw);
        return raw.endsWith('px') || Number.isFinite(px) ? px : undefined;
    }
    const units = Number.parseFloat(value);
    return Number.isFinite(units) ? units * 4 : undefined;
}

/**
 * Pull Tailwind height utilities (h-3, h-3.5, h-[280px], sm:h-44 …) out of
 * `className` and re-express them as theme styles, so MUI's own root height
 * does not swallow the caller's sizing intent.
 */
function heightsFromClassName(
    className: string | undefined,
): Record<string, number | undefined> {
    const result: Record<string, number | undefined> = {};
    if (!className) return result;

    const pattern = /(?:^|\s)((?:sm|md|lg|xl):)?h-(\[[^\]]+\]|[\d.]+)(?=\s|$)/g;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(className)) !== null) {
        const bp = match[1] ? (match[1].slice(0, -1) as Breakpoint) : undefined;
        const px = toPx(match[2]);
        if (px === undefined) continue;
        if (bp) {
            result[`@media (min-width:${MIN_WIDTH[bp]}px)`] = px;
        } else {
            result.height = px;
        }
    }
    return result;
}

function Skeleton({
    className,
    sx,
    variant = 'rectangular',
    ...props
}: MuiSkeletonProps) {
    const heightStyles = heightsFromClassName(className);

    return (
        <MuiSkeleton
            data-slot="skeleton"
            variant={variant}
            className={className}
            sx={[heightStyles, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
            {...props}
        />
    );
}

export { Skeleton };
