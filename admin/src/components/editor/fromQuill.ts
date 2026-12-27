/** Converts stored Quill 2 HTML into markup TipTap can read. */
export function fromQuill(html: string): string {
    const doc = new DOMParser().parseFromString(html, 'text/html');

    doc.querySelectorAll('.ql-ui').forEach((el) => el.remove());

    // Quill stores every list as <ol>; data-list says which kind it really is
    doc.querySelectorAll('ol').forEach((ol) => {
        let list: HTMLElement | null = null;
        let kind = '';
        Array.from(ol.children).forEach((li) => {
            const next =
                li.getAttribute('data-list') === 'bullet' ? 'ul' : 'ol';
            if (!list || next !== kind) {
                kind = next;
                list = doc.createElement(next);
                ol.before(list);
            }
            li.removeAttribute('data-list');
            list.appendChild(li);
        });
        ol.remove();
    });

    for (const align of ['center', 'right', 'justify']) {
        doc.querySelectorAll<HTMLElement>(`.ql-align-${align}`).forEach(
            (el) => {
                el.style.textAlign = align;
            },
        );
    }

    return doc.body.innerHTML;
}
