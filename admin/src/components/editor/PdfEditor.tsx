import { FileText, X } from 'lucide-react';

export interface Pdf {
    url: string;
    publicId: string;
    originalName: string;
}

const MAX_PDFS = 3;
const MAX_BYTES = 20 * 1024 * 1024;

interface Props {
    existing: Pdf[];
    added: File[];
    onChange: (existing: Pdf[], added: File[]) => void;
}

const isValid = (file: File) => {
    if (file.type === 'application/pdf' && file.size <= MAX_BYTES) return true;
    alert(`${file.name}: only PDFs up to 20 MB are allowed`);
    return false;
};

export default function PdfEditor({ existing, added, onChange }: Props) {
    const free = MAX_PDFS - existing.length - added.length;

    const rows = [
        ...existing.map((pdf) => ({
            key: pdf.publicId,
            name: pdf.originalName,
            url: pdf.url as string | undefined,
            remove: () => onChange(existing.filter((p) => p.publicId !== pdf.publicId), added),
            replace: (file: File) => onChange(existing.filter((p) => p.publicId !== pdf.publicId), [...added, file]),
        })),
        ...added.map((file, i) => ({
            key: `new-${i}-${file.name}`,
            name: `${file.name} (not saved yet)`,
            url: undefined,
            remove: () => onChange(existing, added.filter((_, j) => j !== i)),
            replace: (next: File) => onChange(existing, added.map((f, j) => (j === i ? next : f))),
        })),
    ];

    return (
        <fieldset className="space-y-2 border-t border-[#e1e3e1] pt-3">
            <legend className="text-sm font-medium">PDF attachments ({rows.length}/{MAX_PDFS})</legend>

            {rows.map((row) => (
                <div key={row.key} className="flex items-center gap-2 rounded-md bg-[#edf2fa] px-3 py-2 text-xs">
                    <FileText size={14} className="shrink-0" />
                    {row.url ? (
                        <a href={row.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate underline">{row.name}</a>
                    ) : (
                        <span className="min-w-0 flex-1 truncate">{row.name}</span>
                    )}
                    <label className="cursor-pointer text-[#1a73e8] focus-within:underline">
                        Replace
                        <input
                            type="file"
                            accept="application/pdf"
                            className="sr-only"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (file && isValid(file)) row.replace(file);
                            }}
                        />
                    </label>
                    <button type="button" aria-label={`Remove ${row.name}`} onClick={row.remove}>
                        <X size={14} />
                    </button>
                </div>
            ))}

            {free > 0 && (
                <label className="block text-sm">
                    Add PDFs
                    <input
                        type="file"
                        accept="application/pdf"
                        multiple
                        className="mt-1 block w-full text-xs"
                        onChange={(e) => {
                            const files = Array.from(e.target.files ?? []).filter(isValid);
                            e.target.value = '';
                            if (files.length > free) alert(`You can add only ${free} more`);
                            if (files.length) onChange(existing, [...added, ...files.slice(0, free)]);
                        }}
                    />
                </label>
            )}
        </fieldset>
    );
}