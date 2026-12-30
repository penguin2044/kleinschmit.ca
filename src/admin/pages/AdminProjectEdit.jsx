import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TextField from '../../components/TextField.jsx';
import TextArea from '../../components/TextArea.jsx';
import Select from '../../components/Select.jsx';
import Toggle from '../../components/Toggle.jsx';
import SaveBar from '../../components/SaveBar.jsx';
import Toast from '../../components/Toast.jsx';
import MediaPicker from '../MediaPicker.jsx';
import { get, post, put } from '../api.js';

const EMPTY = {
    title: '', summary: '', github_url: '', website_url: '', status: 'draft', featured: false,
    problem: '', built: '', tech_why: '', learned: '', tags: [], main: null, more: [],
};
const MAX_MORE = 4;

// Add / edit one project (Figma: 10b Admin — Add / edit project)
function AdminProjectEdit() {
    const { id } = useParams();
    const isNew = id === 'new';
    const navigate = useNavigate();
    const [form, setForm] = useState(EMPTY);
    const [saved, setSaved] = useState(EMPTY); // to know if there are unsaved changes
    const [allTags, setAllTags] = useState([]);
    const [picking, setPicking] = useState(null); // 'main' | 'more' | null
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');
    const dirty = JSON.stringify(form) !== JSON.stringify(saved);

    useEffect(() => {
        get('/tags').then(setAllTags).catch(() => {});
        if (isNew) return;
        get(`/projects/${id}`).then((p) => {
            const data = {
                title: p.title || '', summary: p.summary || '', github_url: p.github_url || '', website_url: p.website_url || '',
                status: p.status, featured: p.featured,
                problem: p.problem || '', built: p.built || '', tech_why: p.tech_why || '', learned: p.learned || '',
                tags: p.tags.map((t) => t.id),
                main: p.media.find((m) => m.role === 'main') || null,
                more: p.media.filter((m) => m.role !== 'main'),
            };
            setForm(data);
            setSaved(data);
        }).catch((e) => setError(e.message));
    }, [id, isNew]);

    const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
    const toggleTag = (tagId) => setForm({
        ...form,
        tags: form.tags.includes(tagId) ? form.tags.filter((t) => t !== tagId) : [...form.tags, tagId],
    });

    function pick(m) {
        const shot = { media_id: m.id, file_path: m.file_path, alt_text: m.alt_text };
        if (picking === 'main') setForm({ ...form, main: shot });
        else if (!form.more.some((x) => x.media_id === m.id)) setForm({ ...form, more: [...form.more, shot].slice(0, MAX_MORE) });
        setPicking(null);
    }

    async function save() {
        setError('');
        if (!form.title.trim()) return setError('Give the project a title.');
        const body = {
            ...form,
            media: [
                ...(form.main ? [{ media_id: form.main.media_id, role: 'main' }] : []),
                ...form.more.map((m) => ({ media_id: m.media_id, role: 'thumb' })),
            ],
        };
        delete body.main;
        delete body.more;
        try {
            if (isNew) {
                const created = await post('/projects', body);
                navigate(`/admin/projects/${created.id}`, { replace: true });
            } else {
                await put(`/projects/${id}`, body);
                setSaved(form);
            }
            setToast('Saved');
        } catch (e) {
            setError(e.message);
        }
    }

    return (
        <>
            <div className="admin-crumb"><Link to="/admin">Projects</Link></div>
            <div className="admin-head"><h1>{isNew ? 'Add project' : 'Edit project'}</h1></div>
            {error && <p className="admin-error">{error}</p>}

            <div className="admin-form">
                <div className="admin-two">
                    <div className="admin-stack">
                        <div>
                            <span className="admin-label">Main screenshot</span>
                            {form.main ? (
                                <div className="admin-shot main">
                                    <img src={form.main.file_path} alt={form.main.alt_text || ''} />
                                    <button type="button" onClick={() => setForm({ ...form, main: null })}>Remove</button>
                                </div>
                            ) : (
                                <button type="button" className="admin-drop big" onClick={() => setPicking('main')}>Choose image</button>
                            )}
                        </div>
                        <div>
                            <span className="admin-label">More screenshots ({form.more.length} / {MAX_MORE})</span>
                            <div className="admin-shots">
                                {form.more.map((m) => (
                                    <div className="admin-shot" key={m.media_id}>
                                        <img src={m.file_path} alt={m.alt_text || ''} />
                                        <button type="button" onClick={() => setForm({ ...form, more: form.more.filter((x) => x.media_id !== m.media_id) })}>×</button>
                                    </div>
                                ))}
                            </div>
                            {form.more.length < MAX_MORE && (
                                <button type="button" className="admin-drop" onClick={() => setPicking('more')}>Add up to {MAX_MORE}</button>
                            )}
                        </div>
                        <Select label="Status" value={form.status} onChange={set('status')} firstOption="Status"
                            options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
                        <Toggle label="Featured" options={['On', 'Off']} value={form.featured ? 'On' : 'Off'}
                            onChange={(v) => setForm({ ...form, featured: v === 'On' })} />
                    </div>

                    <div className="admin-stack">
                        <TextField label="Title" value={form.title} onChange={set('title')} />
                        <TextField label="One-line summary" value={form.summary} onChange={set('summary')} />
                        <div>
                            <span className="admin-label">Tags</span>
                            <div className="admin-chips">
                                {allTags.map((t) => (
                                    <button type="button" key={t.id} aria-pressed={form.tags.includes(t.id)} onClick={() => toggleTag(t.id)}>{t.name}</button>
                                ))}
                                {allTags.length === 0 && <span className="admin-empty">Add tags on the Tags page first.</span>}
                            </div>
                        </div>
                        <TextField label="GitHub link" value={form.github_url} onChange={set('github_url')} placeholder="https://github.com/penguin2044/…" />
                        <TextField label="Website link" value={form.website_url} onChange={set('website_url')} placeholder="https://…" />
                    </div>
                </div>

                <TextArea label="The problem" value={form.problem} onChange={set('problem')} />
                <TextArea label="What I built" value={form.built} onChange={set('built')} />
                <TextArea label="Tech and why" value={form.tech_why} onChange={set('tech_why')} />
                <TextArea label="What I learned / would change" value={form.learned} onChange={set('learned')} />

                <SaveBar dirty={dirty || isNew} onCancel={() => navigate('/admin')} onSave={save} />
            </div>

            {picking && <MediaPicker onPick={pick} onClose={() => setPicking(null)} />}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </>
    );
}
export default AdminProjectEdit;
