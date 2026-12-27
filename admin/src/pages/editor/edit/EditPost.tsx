import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FileText, Settings, X } from 'lucide-react';
import RichEditor from '@/components/editor/RichEditor';
import { apiClient } from '@/api/api-client';
import AuthorsEditor, { type Authors } from '@/components/editor/AuthorsEditor';
import PdfEditor, { type Pdf } from '@/components/editor/PdfEditor';

interface Post extends Authors {
    _id: string;
    title: string;
    excerpt: string;
    content: string;
    category: string;
    tags: string[];
    status: string;
    pdfs?: Pdf[]
}

export default function EditPost() {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [post, setPost] = useState<Post | null>(null);
    const [tags, setTags] = useState('');
    const [cover, setCover] = useState<File | null>(null);
    const [dirty, setDirty] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [settings, setSettings] = useState(false);
    const [newPdfs, setNewPdfs] = useState<File[]>([]);
    const draftKey = `admin-draft:${slug}`;

    useEffect(() => {
        apiClient
            .get(`/blog/get/${slug}`, { params: { t: Date.now() } })
            .then(({ data }) => {
                let loaded: Post = data.blog;
                const draft = localStorage.getItem(draftKey);
                if (draft && window.confirm('Restore your unsaved changes?')) {
                    loaded = { ...loaded, ...JSON.parse(draft) };
                    setDirty(true);
                }
                setPost(loaded);
                setTags(loaded.tags.join(', '));
            })
            .catch(() => setMessage('Could not load this post'));
    }, [slug, draftKey]);

    useEffect(() => {
        if (!post || !dirty) return;
        const timer = setTimeout(() => {
            const { title, excerpt, content, category, author, coAuthors, externalCoAuthors } = post;
            const draft = { title, excerpt, content, category, author, coAuthors, externalCoAuthors, tags: tags.split(',').map((t) => t.trim()).filter(Boolean) };
            try {
                localStorage.setItem(draftKey, JSON.stringify(draft));
            } catch {
                setMessage('Local backup failed, save manually');
            }
        }, 1000);
        return () => clearTimeout(timer);
    }, [post, tags, dirty, draftKey]);

    useEffect(() => {
        if (!dirty) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty]);

    function update(patch: Partial<Post>) {
        setPost((p) => (p ? { ...p, ...patch } : p));
        setDirty(true);
        setMessage('');
    }

    async function save() {
        if (!post || !dirty || saving) return;
        if (post.status === 'PUBLISHED' && !window.confirm('This post is live. Publish these changes?')) return;

        const form = new FormData();
        form.append('title', post.title);
        form.append('excerpt', post.excerpt);
        form.append('content', post.content);
        form.append('category', post.category);
        form.append('tags', tags);
        if (post.author) form.append('author', post.author._id);
        form.append('coAuthors', JSON.stringify((post.coAuthors ?? []).map((c) => c._id)));
        form.append('externalCoAuthors', JSON.stringify(post.externalCoAuthors ?? []));
        if (cover) form.append('coverImage', cover);
        form.append('keepPdfs', JSON.stringify((post.pdfs ?? []).map((p) => p.publicId)));
        newPdfs.forEach((file) => form.append('pdfs', file));

        setSaving(true);
        try {
            const { data } = await apiClient.put(`/blog/update/${post._id}`, form);
            setPost((p) => (p ? { ...p, pdfs: data.blog.pdfs } : p));
            setNewPdfs([]);
            localStorage.removeItem(draftKey);
            setDirty(false);
            setCover(null);
            setMessage('Saved');
        } catch {
            setMessage('Save failed, your changes are still here');
        } finally {
            setSaving(false);
        }
    }

    if (!post) return <p className="p-6">{message || 'Loading...'}</p>;

    const field = 'mt-1 w-full rounded-md border border-[#c7c7c7] bg-white px-3 py-2 text-sm';

    const header = (
        <div className="flex items-center gap-2 px-3 pt-2">
            <button
                type="button"
                aria-label="Back"
                title="Back"
                onClick={() => {
                    if (!dirty || window.confirm('Leave with unsaved changes?')) navigate(-1);
                }}
                className="grid size-10 shrink-0 place-items-center rounded-full text-[#1a73e8] hover:bg-[#1f1f1f14]"
            >
                <FileText size={28} />
            </button>
            <input
                aria-label="Title"
                placeholder="Untitled document"
                value={post.title}
                onChange={(e) => update({ title: e.target.value })}
                className="min-w-0 flex-1 rounded border border-transparent px-1.5 text-lg hover:border-[#747775] sm:max-w-xl"
            />
            <span role="status" className="hidden text-xs text-[#444746] md:inline">
                {message || (dirty ? 'Unsaved changes' : 'No unsaved changes')}
            </span>
            <div className="ml-auto flex items-center gap-2">
                <button type="button" aria-label="Post settings" title="Post settings" onClick={() => setSettings(true)} className="grid size-10 place-items-center rounded-full hover:bg-[#1f1f1f14]">
                    <Settings size={20} />
                </button>
                <button type="button" onClick={save} disabled={!dirty || saving} className="rounded-full bg-[#c2e7ff] px-5 py-2 text-sm font-medium text-[#001d35] disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save'}
                </button>
            </div>
        </div>
    );

    return (
        <div
            className="fixed inset-0 z-[100] flex flex-col bg-white text-[#1f1f1f] [font-family:Arial,sans-serif] print:static"
            onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                    e.preventDefault();
                    void save();
                }
            }}
        >
            <RichEditor
                key={post._id}
                content={post.content}
                onChange={(content) => update({ content })}
                header={header}
                onSave={save}
                onSettings={() => setSettings(true)}
            />

            {settings && (
                <aside aria-label="Post settings" className="absolute inset-y-0 right-0 z-40 w-full max-w-sm space-y-4 overflow-y-auto border-l border-[#c7c7c7] bg-white p-5 shadow-xl">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-medium">Post settings</h2>
                        <button type="button" aria-label="Close" onClick={() => setSettings(false)}><X size={20} /></button>
                    </div>
                    <AuthorsEditor
                        author={post.author}
                        coAuthors={post.coAuthors ?? []}
                        externalCoAuthors={post.externalCoAuthors ?? []}
                        onChange={update}
                    />
                    <label className="block text-sm">Excerpt
                        <textarea rows={6} className={field} value={post.excerpt} onChange={(e) => update({ excerpt: e.target.value })} />
                    </label>
                    <label className="block text-sm">Category
                        <input className={field} value={post.category} onChange={(e) => update({ category: e.target.value })} />
                    </label>
                    <label className="block text-sm">Tags (comma separated)
                        <input className={field} value={tags} onChange={(e) => { setTags(e.target.value); setDirty(true); }} />
                    </label>
                    <PdfEditor
                        existing={post.pdfs ?? []}
                        added={newPdfs}
                        onChange={(pdfs, files) => {
                            update({ pdfs });
                            setNewPdfs(files);
                        }}
                    />
                    <label className="block text-sm">Replace cover image
                        <input type="file" accept="image/png,image/jpeg,image/webp" className={field} onChange={(e) => { setCover(e.target.files?.[0] ?? null); setDirty(true); }} />
                    </label>
                    {cover && <p className="text-xs">Selected: {cover.name}</p>}
                </aside>
            )}
        </div>
    );
}