import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { apiClient } from '@/api/api-client';

export interface Person {
    _id: string;
    name: string;
    email?: string;
}

export interface Authors {
    author: Person | null;
    coAuthors: Person[];
    externalCoAuthors: string[];
}

interface Props extends Authors {
    onChange: (patch: Partial<Authors>) => void;
}

const field = 'mt-1 w-full rounded-md border border-[#c7c7c7] bg-white px-3 py-2 text-sm';

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
    return (
        <span className="flex items-center gap-1 rounded-full bg-[#edf2fa] py-1 pl-3 pr-2 text-xs">
            {label}
            <button type="button" aria-label={`Remove ${label}`} onClick={onRemove}>
                <X size={14} />
            </button>
        </span>
    );
}

function UserSearch({ label, users, onPick }: { label: string; users: Person[]; onPick: (user: Person) => void }) {
    const [query, setQuery] = useState('');
    const q = query.trim().toLowerCase();
    const matches = q ? users.filter((u) => `${u.name} ${u.email ?? ''}`.toLowerCase().includes(q)).slice(0, 6) : [];

    return (
        <div>
            <input aria-label={label} className={field} placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
            {q && (
                <div className="mt-1 rounded-md border border-[#e1e3e1]">
                    {matches.map((u) => (
                        <button
                            key={u._id}
                            type="button"
                            className="block w-full px-3 py-1.5 text-left text-sm hover:bg-[#f1f3f4]"
                            onClick={() => {
                                onPick(u);
                                setQuery('');
                            }}
                        >
                            {u.name} <span className="text-xs text-[#444746]">{u.email}</span>
                        </button>
                    ))}
                    {!matches.length && <p className="px-3 py-1.5 text-xs text-[#444746]">No users found</p>}
                </div>
            )}
        </div>
    );
}

export default function AuthorsEditor({ author, coAuthors, externalCoAuthors, onChange }: Props) {
    const [users, setUsers] = useState<Person[]>([]);
    const [error, setError] = useState('');
    const [external, setExternal] = useState('');

    useEffect(() => {
        apiClient
            .get('/admin/get-all-users')
            .then(({ data }) => setUsers(data.users))
            .catch(() => setError('Could not load users'));
    }, []);

    const others = users.filter((u) => u._id !== author?._id);
    const available = others.filter((u) => !coAuthors.some((c) => c._id === u._id));

    function addExternal() {
        const name = external.trim();
        if (!name) return;
        if (!externalCoAuthors.some((n) => n.toLowerCase() === name.toLowerCase())) {
            onChange({ externalCoAuthors: [...externalCoAuthors, name] });
        }
        setExternal('');
    }

    return (
        <fieldset className="space-y-3 border-t border-[#e1e3e1] pt-3">
            <legend className="text-sm font-medium">Authors</legend>
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

            <div>
                <p className="text-sm">Main author</p>
                <p className="my-1 text-sm font-medium">{author?.name ?? 'None'}</p>
                <UserSearch
                    label="Change main author"
                    users={others}
                    onPick={(u) => onChange({ author: u, coAuthors: coAuthors.filter((c) => c._id !== u._id) })}
                />
            </div>

            <div>
                <p className="text-sm">Co-authors</p>
                <UserSearch label="Add co-author" users={available} onPick={(u) => onChange({ coAuthors: [...coAuthors, u] })} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {coAuthors.map((c) => (
                        <Chip key={c._id} label={c.name} onRemove={() => onChange({ coAuthors: coAuthors.filter((x) => x._id !== c._id) })} />
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm">
                    Outside contributors
                    <input
                        className={field}
                        placeholder="Type a name, press Enter"
                        value={external}
                        onChange={(e) => setExternal(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                addExternal();
                            }
                        }}
                    />
                </label>
                <button type="button" onClick={addExternal} className="mt-1 text-xs text-[#1a73e8]">Add name</button>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {externalCoAuthors.map((name) => (
                        <Chip key={name} label={name} onRemove={() => onChange({ externalCoAuthors: externalCoAuthors.filter((n) => n !== name) })} />
                    ))}
                </div>
            </div>
        </fieldset>
    );
}