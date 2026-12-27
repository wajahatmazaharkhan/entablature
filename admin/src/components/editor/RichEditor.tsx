import { useRef, useState, type ReactNode } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { AlignableImage, type ImageAlign } from './AlignableImage';
import TextAlign from '@tiptap/extension-text-align';
import { TableKit } from '@tiptap/extension-table';
import { TextStyleKit } from '@tiptap/extension-text-style';
import {
    AlignCenter, AlignJustify, AlignLeft, AlignRight, Baseline, Bold, Highlighter, Image as ImageIcon,
    IndentDecrease, IndentIncrease, Italic, Link as LinkIcon, List, ListOrdered, Printer, Redo2,
    RemoveFormatting, Strikethrough, Table, Underline, Undo2,
} from 'lucide-react';
import { apiClient } from '@/api/api-client';
import { fromQuill } from './fromQuill';

interface Props {
    content: string;
    onChange: (html: string) => void;
    header: ReactNode;
    onSave: () => void;
    onSettings: () => void;
}

const FONTS = ['Literata Variable', 'Arial', 'Georgia', 'Times New Roman', 'Courier New'];
const SIZES = [10, 11, 12, 14, 16, 18, 24, 30, 36];
const ZOOMS = [75, 90, 100, 125, 150];

function Tool(props: { label: string; on?: boolean; off?: boolean; run: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            title={props.label}
            aria-label={props.label}
            aria-pressed={props.on}
            disabled={props.off}
            onMouseDown={(e) => e.preventDefault()}
            onClick={props.run}
            className={`grid size-7 shrink-0 place-items-center rounded disabled:opacity-35 ${props.on ? 'bg-[#d3e3fd] text-[#041e49]' : 'hover:bg-[#1f1f1f14]'}`}
        >
            {props.children}
        </button>
    );
}

const Sep = () => <span className="mx-1 h-5 w-px shrink-0 bg-[#c7c7c7]" />;
const select = 'h-7 shrink-0 rounded bg-transparent px-1 text-sm hover:bg-[#1f1f1f14]';

function Menu({ name, items }: { name: string; items: [string, () => void][] }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded px-2 py-0.5 text-sm hover:bg-[#1f1f1f14]">
                {name}
            </button>
            {open && (
                <div className="absolute left-0 top-full z-30 w-48 rounded-md bg-white py-1.5 shadow-lg ring-1 ring-black/10">
                    {items.map(([label, run]) => (
                        <button
                            key={label}
                            type="button"
                            onClick={() => { setOpen(false); run(); }}
                            className="block w-full px-4 py-1.5 text-left text-sm hover:bg-[#f1f3f4]"
                        >
                            {label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function RichEditor({ content, onChange, header, onSave, onSettings }: Props) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [zoom, setZoom] = useState(100);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({ link: { openOnClick: false } }),
            AlignableImage.configure({ allowBase64: true }),
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            TableKit.configure({ table: { resizable: true } }),
            TextStyleKit,
        ],
        content: fromQuill(content),
        editorProps: {
            attributes: { class: 'prose prose-book max-w-none min-h-[864px] focus:outline-none' },
        },
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
    });

    const s = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            block: e.isActive('heading') ? String(e.getAttributes('heading').level) : '0',
            font: (e.getAttributes('textStyle').fontFamily as string) ?? 'Literata Variable',
            size: (e.getAttributes('textStyle').fontSize as string) ?? '',
            color: (e.getAttributes('textStyle').color as string) ?? '#000000',
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            underline: e.isActive('underline'),
            strike: e.isActive('strike'),
            link: e.isActive('link'),
            align: (e.isActive('image')
                ? e.getAttributes('image').align
                : ['center', 'right', 'justify', 'left'].find((a) => e.isActive({ textAlign: a }))) as ImageAlign | undefined,
            ul: e.isActive('bulletList'),
            ol: e.isActive('orderedList'),
            table: e.isActive('table'),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
        }),
    });

    const chain = () => editor.chain().focus();
    const insertTable = () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    const clearFormat = () => chain().unsetAllMarks().clearNodes().run();

    function align(value: ImageAlign) {
        if (editor.isActive('image')) chain().updateAttributes('image', { align: value }).run();
        else chain().setTextAlign(value).run();
    }

    async function addImage(file: File) {
        const form = new FormData();
        form.append('image', file);
        try {
            const { data } = await apiClient.post('/blog/image', form);
            chain().setImage({ src: data.url, alt: file.name }).run();
        } catch {
            alert('Image upload failed');
        }
    }

    function setLink() {
        const url = window.prompt('Link URL (leave empty to remove)', editor.getAttributes('link').href ?? 'https://');
        if (url === null) return;
        if (!url) chain().extendMarkRange('link').unsetLink().run();
        else chain().extendMarkRange('link').setLink({ href: url }).run();
    }

    function setBlock(level: string) {
        if (level === '0') chain().setParagraph().run();
        else chain().setHeading({ level: Number(level) as 1 | 2 | 3 }).run();
    }

    const icon = 16;

    return (
        <>
            <div className="print:hidden">
                {header}
                <div className="flex flex-wrap gap-0.5 px-14">
                    <Menu name="File" items={[['Save', onSave], ['Print', () => window.print()], ['Post settings', onSettings]]} />
                    <Menu name="Edit" items={[['Undo', () => chain().undo().run()], ['Redo', () => chain().redo().run()], ['Select all', () => chain().selectAll().run()]]} />
                    <Menu name="Insert" items={[['Image', () => fileRef.current?.click()], ['Table', insertTable], ['Link', setLink], ['Horizontal line', () => chain().setHorizontalRule().run()]]} />
                    <Menu name="Format" items={[['Quote', () => chain().toggleBlockquote().run()], ['Code block', () => chain().toggleCodeBlock().run()], ['Clear formatting', clearFormat]]} />
                </div>

                <div className="mx-3 my-1.5 flex items-center gap-0.5 overflow-x-auto rounded-full bg-[#edf2fa] px-3 py-1">
                    <Tool label="Undo" off={!s.canUndo} run={() => chain().undo().run()}><Undo2 size={icon} /></Tool>
                    <Tool label="Redo" off={!s.canRedo} run={() => chain().redo().run()}><Redo2 size={icon} /></Tool>
                    <Tool label="Print" run={() => window.print()}><Printer size={icon} /></Tool>
                    <select aria-label="Zoom" className={select} value={zoom} onChange={(e) => setZoom(Number(e.target.value))}>
                        {ZOOMS.map((z) => <option key={z} value={z}>{z}%</option>)}
                    </select>
                    <Sep />
                    <select aria-label="Text style" className={`${select} w-32`} value={s.block} onChange={(e) => setBlock(e.target.value)}>
                        <option value="0">Normal text</option>
                        <option value="1">Heading 1</option>
                        <option value="2">Heading 2</option>
                        <option value="3">Heading 3</option>
                        {Number(s.block) > 3 && <option value={s.block}>Heading {s.block}</option>}
                    </select>
                    <Sep />
                    <select aria-label="Font" className={`${select} w-36`} value={s.font} onChange={(e) => chain().setFontFamily(e.target.value).run()}>
                        {!FONTS.includes(s.font) && <option value={s.font}>{s.font}</option>}
                        {FONTS.map((f) => <option key={f} value={f}>{f.replace(' Variable', '')}</option>)}
                    </select>
                    <Sep />
                    <select aria-label="Font size" className={select} value={s.size} onChange={(e) => (e.target.value ? chain().setFontSize(e.target.value).run() : chain().unsetFontSize().run())}>
                        <option value="">Auto</option>
                        {s.size && !SIZES.some((n) => `${n}pt` === s.size) && <option value={s.size}>{s.size}</option>}
                        {SIZES.map((n) => <option key={n} value={`${n}pt`}>{n}</option>)}
                    </select>
                    <Sep />
                    <Tool label="Bold" on={s.bold} run={() => chain().toggleBold().run()}><Bold size={icon} /></Tool>
                    <Tool label="Italic" on={s.italic} run={() => chain().toggleItalic().run()}><Italic size={icon} /></Tool>
                    <Tool label="Underline" on={s.underline} run={() => chain().toggleUnderline().run()}><Underline size={icon} /></Tool>
                    <Tool label="Strikethrough" on={s.strike} run={() => chain().toggleStrike().run()}><Strikethrough size={icon} /></Tool>
                    <label title="Text color" className="relative grid size-7 shrink-0 place-items-center rounded hover:bg-[#1f1f1f14]">
                        <Baseline size={icon} />
                        <input type="color" aria-label="Text color" value={s.color.startsWith('#') ? s.color : '#000000'} onChange={(e) => chain().setColor(e.target.value).run()} className="absolute inset-0 opacity-0" />
                    </label>
                    <label title="Highlight color" className="relative grid size-7 shrink-0 place-items-center rounded hover:bg-[#1f1f1f14]">
                        <Highlighter size={icon} />
                        <input type="color" aria-label="Highlight color" defaultValue="#ffff00" onChange={(e) => chain().setBackgroundColor(e.target.value).run()} className="absolute inset-0 opacity-0" />
                    </label>
                    <Sep />
                    <Tool label="Link" on={s.link} run={setLink}><LinkIcon size={icon} /></Tool>
                    <Tool label="Insert image" run={() => fileRef.current?.click()}><ImageIcon size={icon} /></Tool>
                    <Tool label="Insert table" run={insertTable}><Table size={icon} /></Tool>
                    <Sep />
                    <Tool label="Align left" on={s.align === 'left'} run={() => align('left')}><AlignLeft size={icon} /></Tool>
                    <Tool label="Align center" on={s.align === 'center'} run={() => align('center')}><AlignCenter size={icon} /></Tool>
                    <Tool label="Align right" on={s.align === 'right'} run={() => align('right')}><AlignRight size={icon} /></Tool>
                    <Tool label="Justify" on={s.align === 'justify'} run={() => align('justify')}><AlignJustify size={icon} /></Tool>
                    <Sep />
                    <Tool label="Bulleted list" on={s.ul} run={() => chain().toggleBulletList().run()}><List size={icon} /></Tool>
                    <Tool label="Numbered list" on={s.ol} run={() => chain().toggleOrderedList().run()}><ListOrdered size={icon} /></Tool>
                    <Tool label="Decrease list indent" off={!s.ul && !s.ol} run={() => chain().liftListItem('listItem').run()}><IndentDecrease size={icon} /></Tool>
                    <Tool label="Increase list indent" off={!s.ul && !s.ol} run={() => chain().sinkListItem('listItem').run()}><IndentIncrease size={icon} /></Tool>
                    <Tool label="Clear formatting" run={clearFormat}><RemoveFormatting size={icon} /></Tool>
                    {s.table && (
                        <>
                            <Sep />
                            {([
                                ['+ Row', () => chain().addRowAfter().run()],
                                ['+ Column', () => chain().addColumnAfter().run()],
                                ['− Row', () => chain().deleteRow().run()],
                                ['− Column', () => chain().deleteColumn().run()],
                                ['Delete table', () => chain().deleteTable().run()],
                            ] as [string, () => void][]).map(([label, run]) => (
                                <button key={label} type="button" onClick={run} className="shrink-0 whitespace-nowrap rounded px-2 py-1 text-xs hover:bg-[#1f1f1f14]">{label}</button>
                            ))}
                        </>
                    )}
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void addImage(file);
                            e.target.value = '';
                        }}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-auto border-t border-[#e1e3e1] bg-[#f9fbfd] sm:py-4 print:overflow-visible print:border-0 print:p-0">
                <div style={{ zoom: zoom / 100 }} className="doc-page mx-auto min-h-[1056px] w-full max-w-[816px] bg-white px-5 py-8 sm:border sm:border-[#c7c7c7] sm:p-24 print:border-0 print:p-0">
                    <EditorContent editor={editor} />
                </div>
            </div>
        </>
    );
}