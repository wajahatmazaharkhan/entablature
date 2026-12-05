/**
 * src/lib/cookiePreferences.ts
 *
 * Frontend-only cookie preference record (first phase).
 * Stores the visitor's selection in localStorage with a versioned shape so
 * future changes to the structure can be handled safely.
 *
 * This records preferences only — it does not block or delete cookies.
 */

export const COOKIE_PREFERENCES_KEY = 'entablature_cookie_preferences';
export const COOKIE_PREFERENCES_VERSION = 1;

/** Window event dispatched to reopen the preferences dialog from anywhere. */
export const COOKIE_PREFERENCES_EVENT = 'open-cookie-preferences';

export interface CookiePreferences {
    version: number;
    necessary: boolean;
    functional: boolean;
    analytics: boolean;
    marketing: boolean;
    updatedAt: string;
}

export type OptionalCookiePreferences = Pick<
    CookiePreferences,
    'functional' | 'analytics' | 'marketing'
>;

const isBoolean = (value: unknown): value is boolean =>
    typeof value === 'boolean';

/**
 * Reads the saved preference record.
 *
 * Returns null when nothing is stored, the data is corrupted, or the
 * recorded version does not match the current version (so a future shape
 * change safely falls back to showing the notice again rather than
 * crashing).
 *
 * Never throws — localStorage access can fail (private mode, blocked
 * storage) and must not break the site.
 */
export function readCookiePreferences(): CookiePreferences | null {
    try {
        const raw = localStorage.getItem(COOKIE_PREFERENCES_KEY);

        if (!raw) {
            return null;
        }

        const parsed: unknown = JSON.parse(raw);

        if (typeof parsed !== 'object' || parsed === null) {
            return null;
        }

        const record = parsed as Partial<CookiePreferences>;

        if (record.version !== COOKIE_PREFERENCES_VERSION) {
            return null;
        }

        if (
            !isBoolean(record.necessary) ||
            !isBoolean(record.functional) ||
            !isBoolean(record.analytics) ||
            !isBoolean(record.marketing) ||
            typeof record.updatedAt !== 'string'
        ) {
            return null;
        }

        return {
            version: COOKIE_PREFERENCES_VERSION,
            necessary: record.necessary,
            functional: record.functional,
            analytics: record.analytics,
            marketing: record.marketing,
            updatedAt: record.updatedAt,
        };
    } catch (error) {
        console.warn('Could not read cookie preferences:', error);
        return null;
    }
}

/**
 * Persists the visitor's optional selections.
 *
 * `necessary` is always recorded as enabled. A storage failure is logged
 * and swallowed so the UI can still respond to the visitor's action.
 * The record returned reflects what should be considered saved in-memory
 * for the current visit.
 */
export function saveCookiePreferences(
    optional: OptionalCookiePreferences,
): CookiePreferences {
    const record: CookiePreferences = {
        version: COOKIE_PREFERENCES_VERSION,
        necessary: true,
        functional: optional.functional,
        analytics: optional.analytics,
        marketing: optional.marketing,
        updatedAt: new Date().toISOString(),
    };

    try {
        localStorage.setItem(
            COOKIE_PREFERENCES_KEY,
            JSON.stringify(record),
        );
    } catch (error) {
        console.warn('Could not save cookie preferences:', error);
    }

    return record;
}

/** Opens the cookie preferences dialog via a window event. */
export function openCookiePreferences(): void {
    window.dispatchEvent(new CustomEvent(COOKIE_PREFERENCES_EVENT));
}
