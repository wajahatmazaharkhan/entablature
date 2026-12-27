import { useMemo, useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import DOMPurify from 'dompurify';

/**
 * ManuscriptPreview
 *
 * Renders the exact HTML stored in the database (`blog.content`) on a
 * typeset, editorial-style "manuscript page".
 *
 * Fidelity rules:
 *  - Content is rendered as-is (sanitised only) — never rewritten, re-ordered,
 *    summarised or truncated.
 *  - Empty lines (`<p><br></p>`, `<p>&nbsp;</p>`), inline formatting, lists,
 *    blockquotes, tables and images (including Base64 `data:` URLs produced by
 *    the Quill editor) all keep their stored structure and positions.
 *  - Images are constrained only for layout (`max-width` / `height: auto`) so
 *    they never overflow their column; their stored bytes are untouched.
 */
interface ManuscriptPreviewProps {
    /** Raw HTML string exactly as stored on the blog document. */
    content?: string | null;
    /** Used in the empty state message. */
    articleSlug?: string;
}

/** Collapse toggle threshold in px — must match `.manuscript.is-collapsed`. */
const COLLAPSE_THRESHOLD_PX = 800;

// `target="_blank"` links get `rel="noopener noreferrer"` so the opened page
// cannot reach back to `window.opener` (reverse tabnabbing).
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (
        node instanceof HTMLAnchorElement &&
        node.getAttribute('target') === '_blank'
    ) {
        node.setAttribute('rel', 'noopener noreferrer');
    }
});

/**
 * Sanitise untrusted HTML before it reaches `dangerouslySetInnerHTML`.
 * Defaults already allow `data:` URIs on <img> (Base64 embeds) and `style` /
 * `class` attributes; `target` is added so external links can open in a new
 * tab. Scripts, event handlers, iframes, forms, etc. are stripped.
 */
function sanitizeHtml(dirty: string): string {
    return DOMPurify.sanitize(dirty, {
        USE_PROFILES: { html: true },
        ADD_ATTR: ['target'],
    });
}

export default function ManuscriptPreview({
    content,
    articleSlug,
}: ManuscriptPreviewProps) {
    // Sanitise exactly once per stored content value.
    const safeHtml = useMemo(() => {
        const raw = (content ?? '').trim();
        return raw ? sanitizeHtml(raw) : '';
    }, [content]);

    // Whether the document has content worth rendering at all.
    const isEmpty = safeHtml.length === 0;

    // Collapse state — a document shorter than the threshold never collapses.
    const [expanded, setExpanded] = useState(false);
    const [canCollapse, setCanCollapse] = useState(false);

    // Measure after render (images load asynchronously and can change the
    // height), so the toggle appears only when the document actually overflows.
    useEffect(() => {
        if (isEmpty) {
            setCanCollapse(false);
            return;
        }

        const surface = document.querySelector('.manuscript-surface');
        if (!surface) return;

        const measure = () => {
            const overflow = surface.scrollHeight > COLLAPSE_THRESHOLD_PX;
            setCanCollapse(overflow);
            if (!overflow) setExpanded(true);
        };

        measure();

        // Re-measure when any embedded image finishes loading.
        const images = surface.querySelectorAll('img');
        images.forEach((img) => {
            if (!img.complete) img.addEventListener('load', measure);
        });

        const resizeObserver =
            typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(measure)
                : null;
        resizeObserver?.observe(surface);

        return () => {
            images.forEach((img) => img.removeEventListener('load', measure));
            resizeObserver?.disconnect();
        };
    }, [safeHtml, isEmpty]);

    // Empty / missing content — never render a blank white box.
    if (isEmpty) {
        return (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <p className="text-sm font-semibold text-slate-400">
                    No manuscript content has been submitted
                    {articleSlug ? ` for "${articleSlug}"` : ''}.
                </p>
                <p className="mt-2 text-xs text-slate-400">
                    The document body is empty or could not be loaded.
                </p>
            </div>
        );
    }

    const isCollapsed = canCollapse && !expanded;

    return (
        <div className="relative">
            <div
                className={[
                    'manuscript-surface',
                    isCollapsed ? 'is-collapsed' : '',
                ]
                    .filter(Boolean)
                    .join(' ')}
            >
                {/* Rendered exactly as stored, sanitised only. */}
                <div
                    className="manuscript"
                    dangerouslySetInnerHTML={{ __html: safeHtml }}
                />
            </div>

            {isCollapsed && (
                <div className="manuscript-fade" aria-hidden="true" />
            )}

            {canCollapse && (
                <div className="mt-6 flex justify-center">
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                        className="flex items-center gap-2 rounded-full bg-slate-50 px-6 py-2.5 text-xs font-bold tracking-wide text-indigo-600 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-indigo-50 hover:ring-indigo-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                        {expanded ? (
                            <>
                                Collapse draft
                                <ChevronUp className="h-4 w-4" />
                            </>
                        ) : (
                            <>
                                Read full draft
                                <ChevronDown className="h-4 w-4" />
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
