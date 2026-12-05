import React, { useEffect, useRef, useState } from 'react';
import {
    COOKIE_PREFERENCES_EVENT,
    readCookiePreferences,
    saveCookiePreferences,
    type OptionalCookiePreferences,
} from '../lib/cookiePreferences';
import { stopLenis, startLenis } from '../lib/lenis';

/**
 * CookieNotice
 *
 * First-phase cookie notice + preferences dialog.
 *
 * - Shows a bottom banner on first visit (no saved preference).
 * - Persists the visitor's choice in localStorage (frontend-only).
 * - Reopens from anywhere via the `open-cookie-preferences` window event,
 *   or by clicking any element with a `data-cookie-preferences` attribute
 *   (delegated once per island instance, so it survives ClientRouter
 *   navigation without duplicate listeners).
 *
 * This records preferences only — it does not block or delete cookies,
 * and it does not touch authentication, theme, or editor storage.
 */

type DialogState = {
    functional: boolean;
    analytics: boolean;
    marketing: boolean;
};

const DEFAULT_OPTIONAL: DialogState = {
    functional: false,
    analytics: false,
    marketing: false,
};

/* Small accessible switch used by each category row. */
const Switch = ({
    checked,
    disabled = false,
    onChange,
    label,
}: {
    checked: boolean;
    disabled?: boolean;
    onChange?: () => void;
    label: string;
}) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
            checked ? 'bg-primary' : 'bg-border'
        } ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
    >
        <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow-sm transition-all duration-200 ${
                checked ? 'left-[22px]' : 'left-0.5'
            }`}
        />
    </button>
);

/* One category row in the preferences dialog. */
const CategoryRow = ({
    id,
    title,
    description,
    badge,
    checked,
    disabled = false,
    onChange,
}: {
    id: string;
    title: string;
    description: string;
    badge?: string;
    checked: boolean;
    disabled?: boolean;
    onChange?: () => void;
}) => (
    <div className="flex items-start justify-between gap-4 py-4">
        <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
                <label
                    htmlFor={id}
                    className="text-sm font-semibold text-foreground"
                >
                    {title}
                </label>

                {badge ? (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {badge}
                    </span>
                ) : null}
            </div>

            <p className="mt-1 text-[13px] leading-6 text-muted-foreground">
                {description}
            </p>
        </div>

        <Switch
            checked={checked}
            disabled={disabled}
            onChange={onChange}
            label={title}
        />
    </div>
);

const CookieNotice = () => {
    const [bannerVisible, setBannerVisible] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [draft, setDraft] = useState<DialogState>(DEFAULT_OPTIONAL);

    const dialogRef = useRef<HTMLDivElement>(null);
    const previouslyFocusedRef = useRef<HTMLElement | null>(null);

    /* Open the dialog from saved preferences (or neutral defaults). */
    const openDialog = () => {
        const record = readCookiePreferences();

        setDraft(
            record
                ? {
                      functional: record.functional,
                      analytics: record.analytics,
                      marketing: record.marketing,
                  }
                : DEFAULT_OPTIONAL,
        );

        previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
        setDialogOpen(true);
    };

    const closeDialog = () => {
        setDialogOpen(false);
    };

    /* Persist and close — used by Accept all / Reject optional / Save. */
    const persistAndClose = (optional: OptionalCookiePreferences) => {
        saveCookiePreferences(optional);
        setBannerVisible(false);
        setDialogOpen(false);
    };

    /* Mount: decide banner visibility, wire up global reopen hooks. */
    useEffect(() => {
        const record = readCookiePreferences();

        if (!record) {
            setBannerVisible(true);
        }

        const onOpenEvent = () => openDialog();

        // Delegated so the Footer button works no matter when the Footer
        // markup was rendered by the ClientRouter.
        const onClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;

            if (target?.closest('[data-cookie-preferences]')) {
                event.preventDefault();
                openDialog();
            }
        };

        window.addEventListener(COOKIE_PREFERENCES_EVENT, onOpenEvent);
        document.addEventListener('click', onClick);

        return () => {
            window.removeEventListener(COOKIE_PREFERENCES_EVENT, onOpenEvent);
            document.removeEventListener('click', onClick);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* Lock background scroll while the dialog is open (mirrors AuthModal). */
    useEffect(() => {
        if (dialogOpen) {
            try {
                stopLenis();
            } catch {
                // lenis might not be initialized on this page
            }

            document.body.style.overflow = 'hidden';
        } else {
            try {
                startLenis();
            } catch {
                // lenis might not be initialized on this page
            }

            document.body.style.overflow = '';
        }

        return () => {
            try {
                startLenis();
            } catch {
                // lenis cleanup
            }

            document.body.style.overflow = '';
        };
    }, [dialogOpen]);

    /*
     * Dialog keyboard behaviour: Escape closes WITHOUT saving, Tab is
     * trapped inside the dialog, and focus is restored on close.
     */
    useEffect(() => {
        if (!dialogOpen) {
            return;
        }

        previouslyFocusedRef.current = document.activeElement as HTMLElement | null;

        const focusFirst = () => {
            const first = dialogRef.current?.querySelector<HTMLElement>(
                'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
            );

            (first ?? dialogRef.current)?.focus();
        };

        const animationFrame = requestAnimationFrame(focusFirst);

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeDialog();
                return;
            }

            if (event.key !== 'Tab' || !dialogRef.current) {
                return;
            }

            const focusables = Array.from(
                dialogRef.current.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
                ),
            );

            if (focusables.length === 0) {
                return;
            }

            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            const active = document.activeElement;

            if (event.shiftKey && active === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && active === last) {
                event.preventDefault();
                first.focus();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => {
            cancelAnimationFrame(animationFrame);
            window.removeEventListener('keydown', onKeyDown);

            const previous = previouslyFocusedRef.current;

            if (previous && document.contains(previous)) {
                previous.focus();
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dialogOpen]);

    return (
        <>
            {/* ---------- First-visit banner ---------- */}
            {bannerVisible ? (
                <div
                    role="region"
                    aria-label="Cookie notice"
                    className="fixed inset-x-4 bottom-24 z-[35] mx-auto max-w-3xl md:inset-x-6 md:bottom-6"
                >
                    <div className="rounded-[24px] border border-border bg-card/95 p-5 shadow-[0_10px_35px_rgb(16_45_25/0.12)] backdrop-blur-lg sm:p-6">
                        <h2 className="text-base font-semibold text-foreground sm:text-lg">
                            Your privacy matters to us.
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Entablature uses essential cookies and similar
                            browser technologies to keep the platform secure,
                            maintain your session, and provide core
                            functionality. You can review your preferences and
                            learn more in our{' '}
                            <a
                                href="/privacy"
                                className="font-medium text-foreground underline underline-offset-4 hover:opacity-70"
                            >
                                Privacy&nbsp;Policy
                            </a>
                            .
                        </p>

                        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                            <button
                                type="button"
                                onClick={() =>
                                    persistAndClose({
                                        functional: true,
                                        analytics: true,
                                        marketing: true,
                                    })
                                }
                                className="rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                                Accept all
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    persistAndClose({
                                        functional: false,
                                        analytics: false,
                                        marketing: false,
                                    })
                                }
                                className="rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                                Reject optional
                            </button>

                            <button
                                type="button"
                                onClick={openDialog}
                                className="rounded-full px-5 py-2.5 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                                Customize preferences
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}

            {/* ---------- Preferences dialog ---------- */}
            {dialogOpen ? (
                <div
                    className="fixed inset-0 z-[150] flex items-end justify-center p-0 sm:items-center sm:p-6"
                    onMouseDown={(event) => {
                        // Click outside closes WITHOUT saving.
                        if (event.target === event.currentTarget) {
                            closeDialog();
                        }
                    }}
                >
                    {/* Backdrop */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm"
                    />

                    <div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cookie-preferences-title"
                        tabIndex={-1}
                        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-border bg-card shadow-[0_20px_60px_rgb(16_45_25/0.25)] focus:outline-none sm:rounded-[28px]"
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-4">
                            <div>
                                <p className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                                    Privacy
                                </p>

                                <h2
                                    id="cookie-preferences-title"
                                    className="mt-1 text-lg font-semibold text-foreground"
                                >
                                    Cookie preferences
                                </h2>
                            </div>

                            <button
                                type="button"
                                aria-label="Close cookie preferences"
                                onClick={closeDialog}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    aria-hidden="true"
                                >
                                    <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Categories */}
                        <div className="divide-y divide-border px-6">
                            <CategoryRow
                                id="cookie-necessary"
                                title="Necessary"
                                badge="Always on"
                                description="Required for authentication, session security, and essential platform functionality. These cannot be turned off."
                                checked
                                disabled
                            />

                            <CategoryRow
                                id="cookie-functional"
                                title="Functional"
                                description="Remembers your preferences and convenience features so the platform works the way you expect between visits."
                                checked={draft.functional}
                                onChange={() =>
                                    setDraft((current) => ({
                                        ...current,
                                        functional: !current.functional,
                                    }))
                                }
                            />

                            <CategoryRow
                                id="cookie-analytics"
                                title="Analytics"
                                description="Would help us understand how the platform is used and improve the service. No analytics service is currently active on Entablature."
                                checked={draft.analytics}
                                onChange={() =>
                                    setDraft((current) => ({
                                        ...current,
                                        analytics: !current.analytics,
                                    }))
                                }
                            />

                            <CategoryRow
                                id="cookie-marketing"
                                title="Marketing"
                                description="Would support advertising or marketing-related technologies. No marketing service is currently active on Entablature."
                                checked={draft.marketing}
                                onChange={() =>
                                    setDraft((current) => ({
                                        ...current,
                                        marketing: !current.marketing,
                                    }))
                                }
                            />
                        </div>

                        {/* Transparency note */}
                        <div className="mx-6 mt-4 rounded-2xl border border-border bg-muted px-4 py-3">
                            <p className="text-[13px] leading-6 text-muted-foreground">
                                Your selection is saved locally in your browser.
                                This preference record does not block or delete
                                cookies, and your theme and editor drafts are
                                never affected by your choice here.
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse gap-3 px-6 pt-5 pb-6 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={closeDialog}
                                className="rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => persistAndClose(draft)}
                                className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                                Save my preferences
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
};

export default CookieNotice;
