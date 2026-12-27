import * as React from 'react';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import { Menu, X } from 'lucide-react';

import { cn } from '@/lib/utils';

import AdminSidebar from '@/components/siderbar/Adminsidebar';

import { apiClient } from '@/api/api-client';

import { toast } from '@/components/ui/toast';

// Reuse AdminSidebar's own prop types instead of re-declaring/exporting
// new ones from that file — keeps this wrapper in sync automatically and
// requires zero changes to AdminSidebar.tsx.
type AdminSidebarProps = React.ComponentProps<typeof AdminSidebar>;

interface AdminLayoutProps {
    role?: AdminSidebarProps['role'];
    userName?: AdminSidebarProps['userName'];
    onLogout?: AdminSidebarProps['onLogout'];
    navItems?: AdminSidebarProps['navItems'];

    /**
     * Optional page heading rendered above `children`, in a consistent
     * spot on every page. Omit entirely if a page wants to draw its own
     * heading (e.g. it needs custom layout in that space).
     */
    title?: React.ReactNode;

    /** Optional one-line description shown under `title`. */
    description?: React.ReactNode;

    /** Optional actions (buttons, filters) aligned to the right of the header row. */
    actions?: React.ReactNode;

    /** Cap the content column's width. */
    contentWidth?: 'default' | 'full';

    children: React.ReactNode;
}

/**
 * Shared layout for every admin/editor page.
 *
 * Owns the sidebar's open state and renders the mobile nav trigger itself,
 * as a normal in-flow element (`sticky`, not `fixed`) at the top of the
 * content column.
 *
 * `AdminSidebar` is rendered with `hideTrigger` so its own built-in
 * floating button never mounts.
 */
export default function AdminPanelLayout({
    role = 'ADMIN',
    userName,
    navItems,
    title,
    description,
    actions,
    contentWidth = 'default',
    children,
}: AdminLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    const logoutUser = async () => {
        try {
            await apiClient.post('/user/logout');

            toast.add({
                type: 'success',
                description: 'Signed out successfully.',
            });

            window.location.href = '/';
        } catch (error) {
            toast.add({
                type: 'error',
                description: 'Unable to sign out. Please try again.',
            });

            console.error(error);
        }
    };

    return (
        <Box
            sx={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                bgcolor: 'background.default',
            }}
        >
            <AdminSidebar
                role={role}
                userName={userName}
                onLogout={logoutUser}
                navItems={navItems}
                hideTrigger
                isOpen={isSidebarOpen}
                onOpenChange={setIsSidebarOpen}
            />

            <Box
                sx={{
                    display: 'flex',
                    minWidth: 0,
                    flex: 1,
                    flexDirection: 'column',
                }}
            >
                {/*
                    In-flow mobile topbar. Sticky, not fixed — it reserves
                    height in the document, so it cannot overlap whatever
                    the page renders next.
                */}
                <Box
                    component="header"
                    sx={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 20,
                        display: { xs: 'flex', md: 'none' },
                        height: 56,
                        flexShrink: 0,
                        alignItems: 'center',
                        gap: 1.5,
                        px: 2,
                        bgcolor: 'rgba(255,255,255,0.9)',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        backdropFilter: 'blur(8px)',
                    }}
                >
                    <IconButton
                        size="small"
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                        aria-label={
                            isSidebarOpen
                                ? 'Close navigation menu'
                                : 'Open navigation menu'
                        }
                        aria-expanded={isSidebarOpen}
                        aria-controls="admin-sidebar"
                        sx={{
                            width: 36,
                            height: 36,
                            flexShrink: 0,
                            borderRadius: '8px',
                            color: isSidebarOpen ? '#ffffff' : 'text.secondary',
                            bgcolor: isSidebarOpen ? '#121826' : 'transparent',
                            transition:
                                'background-color 150ms ease, transform 150ms ease',
                            '&:active': { transform: 'scale(0.92)' },
                        }}
                    >
                        <Box
                            sx={{
                                position: 'relative',
                                display: 'flex',
                                width: 20,
                                height: 20,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Menu
                                className={cn(
                                    'absolute h-5 w-5 transition-all duration-200 ease-out motion-reduce:transition-none',
                                    isSidebarOpen
                                        ? 'rotate-90 scale-0 opacity-0'
                                        : 'rotate-0 scale-100 opacity-100',
                                )}
                            />

                            <X
                                className={cn(
                                    'absolute h-5 w-5 transition-all duration-200 ease-out motion-reduce:transition-none',
                                    isSidebarOpen
                                        ? 'rotate-0 scale-100 opacity-100'
                                        : '-rotate-90 scale-0 opacity-0',
                                )}
                            />
                        </Box>
                    </IconButton>

                    {title && (
                        <Typography
                            variant="subtitle2"
                            noWrap
                            sx={{ color: 'text.primary', fontWeight: 600 }}
                        >
                            {title}
                        </Typography>
                    )}
                </Box>

                <Box component="main" sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                        sx={{
                            width: '100%',
                            px: { xs: 2, sm: 3, lg: 4 },
                            py: 6,
                            ...(contentWidth === 'default'
                                ? { maxWidth: 'none' }
                                : {}),
                        }}
                    >
                        {(title || description || actions) && (
                            <Box
                                sx={{
                                    mb: 6,
                                    pb: 2.5,
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    alignItems: {
                                        xs: 'stretch',
                                        sm: 'flex-end',
                                    },
                                    justifyContent: 'space-between',
                                    gap: 4,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                }}
                            >
                                <Box sx={{ minWidth: 0 }}>
                                    {title && (
                                        <Typography
                                            variant="h5"
                                            sx={{
                                                display: {
                                                    xs: 'none',
                                                    md: 'block',
                                                },
                                                fontWeight: 600,
                                                letterSpacing: '-0.015em',
                                                color: 'text.primary',
                                            }}
                                        >
                                            {title}
                                        </Typography>
                                    )}

                                    {description && (
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                mt: 1,
                                                maxWidth: '42rem',
                                                color: 'text.secondary',
                                            }}
                                        >
                                            {description}
                                        </Typography>
                                    )}
                                </Box>

                                {actions && (
                                    <Stack
                                        direction="row"
                                        spacing={1.5}
                                        sx={{ flexShrink: 0 }}
                                    >
                                        {actions}
                                    </Stack>
                                )}
                            </Box>
                        )}

                        {children}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
