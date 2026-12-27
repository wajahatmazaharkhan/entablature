import Image from '@tiptap/extension-image';

const STYLES = {
    left: 'display:block;margin-left:0;margin-right:auto',
    center: 'display:block;margin-left:auto;margin-right:auto',
    right: 'display:block;margin-left:auto;margin-right:0',
    justify: 'display:block;width:100%;height:auto',
};

export type ImageAlign = keyof typeof STYLES;

/** Image with an alignment saved as inline style, so the public page shows it too. */
export const AlignableImage = Image.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            align: {
                default: null,
                parseHTML: (el: HTMLElement) => {
                    if (el.style.width === '100%') return 'justify';
                    if (el.style.marginLeft === 'auto') return el.style.marginRight === 'auto' ? 'center' : 'right';
                    return el.style.marginRight === 'auto' ? 'left' : null;
                },
                renderHTML: (attrs) => (attrs.align ? { style: STYLES[attrs.align as ImageAlign] } : {}),
            },
        };
    },
});