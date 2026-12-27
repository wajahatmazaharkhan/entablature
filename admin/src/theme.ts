import { createTheme } from '@mui/material/styles';
import type { ThemeOptions } from '@mui/material/styles';

/**
 * Unified Material UI design system for the Entablature admin portal.
 *
 * Design language: restrained enterprise SaaS — indigo primary (brand),
 * amber accent (sidebar/dark surfaces), slate neutrals, Public Sans type.
 * All component overrides live here so individual screens inherit a
 * consistent look without one-off styling.
 */

const BRAND_DARK = '#121826'; // sidebar / dark surface
const SLATE_50 = '#f8fafc';
const SLATE_100 = '#f1f5f9';
const SLATE_200 = '#e2e8f0';
const SLATE_300 = '#cbd5e1';
const SLATE_400 = '#94a3b8';
const SLATE_500 = '#64748b';
const SLATE_600 = '#475569';
const SLATE_700 = '#334155';
const SLATE_800 = '#1e293b';
const SLATE_900 = '#0f172a';

const INDIGO_50 = '#eef2ff';
const INDIGO_100 = '#e0e7ff';
const INDIGO_500 = '#6366f1';
const INDIGO_600 = '#4f46e5';
const INDIGO_700 = '#4338ca';
const INDIGO_800 = '#3730a3';

const AMBER_300 = '#fcd34d';
const AMBER_400 = '#fbbf24';

const themeOptions: ThemeOptions = {
    palette: {
        mode: 'light',
        primary: {
            main: INDIGO_600,
            dark: INDIGO_700,
            light: INDIGO_500,
            contrastText: '#ffffff',
        },
        secondary: {
            main: SLATE_600,
            dark: SLATE_700,
            light: SLATE_500,
            contrastText: '#ffffff',
        },
        error: {
            main: '#e11d48',
            dark: '#be123c',
            light: '#fb7185',
            contrastText: '#ffffff',
        },
        warning: {
            main: '#f59e0b',
            dark: '#d97706',
            light: '#fbbf24',
            contrastText: '#0f172a',
        },
        success: {
            main: '#10b981',
            dark: '#059669',
            light: '#34d399',
            contrastText: '#ffffff',
        },
        info: {
            main: '#3b82f6',
            dark: '#2563eb',
            light: '#60a5fa',
            contrastText: '#ffffff',
        },
        background: {
            default: SLATE_50,
            paper: '#ffffff',
        },
        text: {
            primary: SLATE_900,
            secondary: SLATE_500,
            disabled: SLATE_400,
        },
        divider: SLATE_200,
        action: {
            hover: SLATE_100,
            selected: INDIGO_50,
            disabled: SLATE_300,
            disabledBackground: SLATE_100,
        },
        grey: {
            50: SLATE_50,
            100: SLATE_100,
            200: SLATE_200,
            300: SLATE_300,
            400: SLATE_400,
            500: SLATE_500,
            600: SLATE_600,
            700: SLATE_700,
            800: SLATE_800,
            900: SLATE_900,
        },
    },

    shape: {
        borderRadius: 12,
    },

    typography: {
        fontFamily:
            "'Public Sans Variable', 'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontSize: 14,
        fontWeightLight: 300,
        fontWeightRegular: 400,
        fontWeightMedium: 500,
        fontWeightBold: 700,
        h1: {
            fontSize: '2rem',
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
        },
        h2: {
            fontSize: '1.75rem',
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: '-0.02em',
        },
        h3: {
            fontSize: '1.5rem',
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: '-0.015em',
        },
        h4: {
            fontSize: '1.25rem',
            fontWeight: 700,
            lineHeight: 1.35,
            letterSpacing: '-0.01em',
        },
        h5: {
            fontSize: '1.125rem',
            fontWeight: 600,
            lineHeight: 1.4,
            letterSpacing: '-0.01em',
        },
        h6: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.45 },
        subtitle1: { fontSize: '0.9375rem', fontWeight: 500, lineHeight: 1.5 },
        subtitle2: {
            fontSize: '0.875rem',
            fontWeight: 500,
            lineHeight: 1.5,
            color: SLATE_700,
        },
        body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
        body2: { fontSize: '0.875rem', lineHeight: 1.6, color: SLATE_600 },
        caption: { fontSize: '0.75rem', lineHeight: 1.5, color: SLATE_500 },
        overline: {
            fontSize: '0.6875rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: SLATE_500,
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
            letterSpacing: '0em',
        },
    },

    spacing: 8,

    shadows: [
        'none',
        '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
        '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)',
        '0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)',
        '0 4px 10px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.05)',
        '0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)',
        '0 10px 20px -4px rgba(15, 23, 42, 0.1), 0 4px 8px -4px rgba(15, 23, 42, 0.05)',
        '0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.05)',
        '0 25px 50px -12px rgba(15, 23, 42, 0.22)',
        // Pad to MUI v9's required shadow slots (25) with a neutral modal shadow.
        ...(Array(25 - 10).fill(
            '0 25px 50px -12px rgba(15, 23, 42, 0.22)',
        ) as string[]),
    ] as ThemeOptions['shadows'],
    components: {
        // ---------------- Buttons ----------------
        MuiButton: {
            defaultProps: {
                disableElevation: true,
                disableRipple: false,
            },
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 8,
                    fontSize: '0.875rem',
                    lineHeight: 1.4,
                    paddingTop: 7,
                    paddingBottom: 7,
                    transition:
                        'background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease, color 150ms ease',
                    '&.MuiButton-containedPrimary:hover': {
                        backgroundColor: INDIGO_700,
                    },
                    '&.MuiButton-containedSecondary:hover': {
                        backgroundColor: SLATE_700,
                    },
                    '&.MuiButton-outlined': {
                        borderColor: SLATE_300,
                        color: SLATE_700,
                        backgroundColor: '#ffffff',
                        '&:hover': {
                            borderColor: SLATE_400,
                            backgroundColor: SLATE_50,
                        },
                    },
                    '&.MuiButton-outlinedPrimary': {
                        borderColor: SLATE_300,
                        '&:hover': {
                            borderColor: INDIGO_600,
                            backgroundColor: INDIGO_50,
                        },
                    },
                    '&.MuiButton-text': {
                        color: SLATE_600,
                        '&:hover': {
                            backgroundColor: SLATE_100,
                            color: SLATE_900,
                        },
                    },
                },
                sizeSmall: {
                    fontSize: '0.8125rem',
                    paddingTop: 4,
                    paddingBottom: 4,
                    paddingLeft: 12,
                    paddingRight: 12,
                    minHeight: 30,
                },
                sizeMedium: {
                    minHeight: 36,
                },
                sizeLarge: {
                    fontSize: '0.9375rem',
                    minHeight: 42,
                    paddingTop: 10,
                    paddingBottom: 10,
                    paddingLeft: 20,
                    paddingRight: 20,
                },
                startIcon: { marginRight: 6 },
                endIcon: { marginLeft: 6 },
            },
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    transition: 'background-color 150ms ease, color 150ms ease',
                },
                sizeSmall: { padding: 6 },
            },
        },
        MuiButtonGroup: {
            styleOverrides: { root: { borderRadius: 8 } },
        },

        // ---------------- Surfaces ----------------
        MuiPaper: {
            styleOverrides: {
                root: { backgroundImage: 'none' },
                elevation1: { boxShadow: '0 1px 2px 0 rgba(15, 23, 42, 0.05)' },
            },
        },
        MuiCard: {
            defaultProps: { elevation: 0 },
            styleOverrides: {
                root: {
                    border: `1px solid ${SLATE_200}`,
                    borderRadius: 16,
                    backgroundColor: '#ffffff',
                    boxShadow: '0 1px 2px 0 rgba(15, 23, 42, 0.04)',
                },
            },
        },
        MuiCardHeader: {
            styleOverrides: {
                root: { padding: '20px 24px 8px' },
                title: { fontSize: '1rem', fontWeight: 600, color: SLATE_900 },
                subheader: { fontSize: '0.8125rem', color: SLATE_500 },
                action: { alignSelf: 'flex-start' },
            },
        },
        MuiCardContent: {
            styleOverrides: {
                root: {
                    padding: '12px 24px 20px',
                    '&:last-child': { paddingBottom: 20 },
                },
            },
        },
        MuiCardActions: {
            styleOverrides: { root: { padding: '8px 16px 16px' } },
        },
        MuiDivider: {
            styleOverrides: { root: { borderColor: SLATE_200 } },
        },

        // ---------------- Inputs ----------------
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    backgroundColor: '#ffffff',
                    fontSize: '0.875rem',
                    color: SLATE_900,
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: SLATE_400,
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: INDIGO_600,
                        borderWidth: 2,
                    },
                    '&.Mui-disabled': {
                        backgroundColor: SLATE_100,
                        color: SLATE_400,
                    },
                },
                notchedOutline: { borderColor: SLATE_300 },
                input: {
                    paddingTop: 10,
                    paddingBottom: 10,
                    '&::placeholder': { color: SLATE_400, opacity: 1 },
                },
            },
        },
        MuiFormControlLabel: {
            styleOverrides: {
                label: { fontSize: '0.875rem', color: SLATE_700 },
            },
        },
        MuiInputLabel: {
            styleOverrides: {
                outlined: { fontSize: '0.875rem', color: SLATE_500 },
            },
        },
        MuiSelect: {
            styleOverrides: {
                select: {
                    fontSize: '0.875rem',
                    paddingTop: 10,
                    paddingBottom: 10,
                },
            },
        },
        MuiCheckbox: {
            styleOverrides: { root: { color: SLATE_400 } },
        },
        MuiSwitch: {
            styleOverrides: {
                root: {
                    '& .MuiSwitch-switchBase.Mui-checked': {
                        color: INDIGO_600,
                    },
                },
            },
        },
        MuiTextField: {
            defaultProps: { variant: 'outlined', size: 'medium' },
        },

        // ---------------- Chips / badges ----------------
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    height: 26,
                    color: SLATE_700,
                    backgroundColor: SLATE_100,
                    '&.MuiChip-colorPrimary': {
                        backgroundColor: INDIGO_100,
                        color: INDIGO_800,
                    },
                    '&.MuiChip-colorSecondary': {
                        backgroundColor: SLATE_100,
                        color: SLATE_700,
                    },
                    '&.MuiChip-colorError': {
                        backgroundColor: '#ffe4e6',
                        color: '#be123c',
                    },
                    '&.MuiChip-colorSuccess': {
                        backgroundColor: '#d1fae5',
                        color: '#047857',
                    },
                    '&.MuiChip-colorWarning': {
                        backgroundColor: '#fef3c7',
                        color: '#b45309',
                    },
                    '&.MuiChip-colorInfo': {
                        backgroundColor: '#dbeafe',
                        color: '#1d4ed8',
                    },
                    '&.MuiChip-outlined': {
                        borderColor: SLATE_300,
                        color: SLATE_600,
                        backgroundColor: '#ffffff',
                    },
                },
                label: { paddingLeft: 10, paddingRight: 10 },
                sizeSmall: { height: 22, fontSize: '0.6875rem' },
            },
        },
        MuiBadge: {
            styleOverrides: {
                badge: { fontSize: '0.625rem', fontWeight: 700 },
            },
        },

        // ---------------- Navigation ----------------
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    minHeight: 40,
                    paddingTop: 8,
                    paddingBottom: 8,
                    '&.Mui-selected': {
                        backgroundColor: INDIGO_50,
                        color: INDIGO_700,
                        fontWeight: 600,
                        '&:hover': { backgroundColor: INDIGO_100 },
                    },
                },
            },
        },
        MuiListItemIcon: {
            styleOverrides: { root: { minWidth: 36, color: 'inherit' } },
        },
        MuiListItemText: {
            styleOverrides: {
                primary: { fontSize: '0.875rem' },
            },
        },
        MuiAppBar: {
            defaultProps: { elevation: 0, color: 'inherit' },
            styleOverrides: {
                root: {
                    backgroundColor: '#ffffff',
                    color: SLATE_900,
                    borderBottom: `1px solid ${SLATE_200}`,
                },
            },
        },
        MuiToolbar: {
            styleOverrides: { regular: { minHeight: 56 } },
        },

        // ---------------- Overlays ----------------
        MuiDialog: {
            styleOverrides: {
                paper: {
                    borderRadius: 16,
                    border: `1px solid ${SLATE_200}`,
                    boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.22)',
                },
            },
        },
        MuiDialogTitle: {
            styleOverrides: {
                root: {
                    fontSize: '1.0625rem',
                    fontWeight: 700,
                    color: SLATE_900,
                    padding: '20px 24px 8px',
                    letterSpacing: '-0.01em',
                },
            },
        },
        MuiDialogContent: {
            styleOverrides: {
                root: { padding: '12px 24px', color: SLATE_700 },
            },
        },
        MuiDialogActions: {
            styleOverrides: {
                root: {
                    padding: '8px 24px 20px',
                    justifyContent: 'flex-end',
                    gap: 8,
                },
            },
        },
        MuiMenu: {
            styleOverrides: {
                paper: {
                    borderRadius: 10,
                    border: `1px solid ${SLATE_200}`,
                    boxShadow: '0 10px 20px -4px rgba(15, 23, 42, 0.12)',
                },
            },
        },
        MuiMenuItem: {
            styleOverrides: {
                root: { borderRadius: 6, fontSize: '0.875rem', minHeight: 38 },
            },
        },
        MuiPopover: {
            styleOverrides: {
                paper: { borderRadius: 12, border: `1px solid ${SLATE_200}` },
            },
        },
        MuiTooltip: {
            defaultProps: { arrow: true },
            styleOverrides: {
                tooltip: {
                    backgroundColor: SLATE_800,
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    borderRadius: 8,
                    padding: '6px 10px',
                },
                arrow: { color: SLATE_800 },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    alignItems: 'flex-start',
                    '&.MuiAlert-standardError': {
                        backgroundColor: '#fff1f2',
                        color: '#9f1239',
                    },
                    '&.MuiAlert-standardWarning': {
                        backgroundColor: '#fffbeb',
                        color: '#92400e',
                    },
                    '&.MuiAlert-standardSuccess': {
                        backgroundColor: '#ecfdf5',
                        color: '#065f46',
                    },
                    '&.MuiAlert-standardInfo': {
                        backgroundColor: '#eff6ff',
                        color: '#1e40af',
                    },
                },
                message: { padding: '10px 0' },
                icon: { padding: '10px 0 10px 0', marginRight: 10 },
            },
        },
        MuiSnackbar: {
            styleOverrides: { root: { left: 'auto', right: 16, bottom: 16 } },
        },
        MuiAvatar: {
            styleOverrides: {
                root: { fontWeight: 600, backgroundColor: INDIGO_600 },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundColor: BRAND_DARK,
                    color: '#e2e8f0',
                    borderRight: 'none',
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: 4,
                    height: 6,
                    backgroundColor: SLATE_100,
                },
            },
        },
        MuiCircularProgress: {
            defaultProps: { thickness: 3 },
        },
        MuiTableHead: {
            styleOverrides: {
                root: { backgroundColor: SLATE_50 },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: SLATE_500,
                    borderBottom: `1px solid ${SLATE_200}`,
                    paddingTop: 12,
                    paddingBottom: 12,
                },
                body: {
                    fontSize: '0.875rem',
                    color: SLATE_700,
                    borderBottom: `1px solid ${SLATE_100}`,
                    paddingTop: 12,
                    paddingBottom: 12,
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:hover': { backgroundColor: SLATE_50 },
                    transition: 'background-color 120ms ease',
                },
            },
        },
        MuiPaginationItem: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                },
            },
        },
    },
};

const theme = createTheme(themeOptions);

export const BRAND_COLORS = {
    brandDark: BRAND_DARK,
    amber: AMBER_400,
    amberLight: AMBER_300,
    indigo: INDIGO_600,
    indigoDark: INDIGO_700,
    indigoSoft: INDIGO_50,
} as const;

export default theme;
