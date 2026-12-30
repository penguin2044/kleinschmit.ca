import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PixelButton from '../../components/PixelButton.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import Toast from '../../components/Toast.jsx';
import { del, get, put } from '../api.js';

// Dashboard: every project. Drag :: to reorder (that's the order on the site).
function AdminProjects() {
    const [projects, setProjects] = useState(null);
    const [error, setError] = useState('');
    const [dragId, setDragId] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [toast, setToast] = useState('');

    const load = () => get('/projects').then(setProjects).catch((e) => setError(e.message));
    useEffect(() => { load(); }, []);

    // drag and drop: move the dragged row over another row, save when dropped
    function dragOver(e, overId) {
        e.preventDefault();
        if (dragId === null || dragId === overId) return;
        const list = [...projects];
        const from = list.findIndex((p) => p.id === dragId);
        const to = list.findIndex((p) => p.id === overId);
        list.splice(to, 0, list.splice(from, 1)[0]);
        setProjects(list);
    }
    async function drop() {
        setDragId(null);
        try {
            await put('/projects/order', { ids: projects.map((p) => p.id) });
            setToast('Order saved');
        } catch (e) { setError(e.message); }
    }

    // featured On/Off: the edit route needs the whole project, so read it first
    async function toggleFeatured(p) {
        try {
            const full = await get(`/projects/${p.id}`);
            await put(`/projects/${p.id}`, {
                ...full,
                featured: !full.featured,
                tags: full.tags.map((t) => t.id),
                media: full.media.map((m) => ({ media_id: m.media_id, role: m.role })),
            });
            setProjects(projects.map((x) => (x.id === p.id ? { ...x, featured: !x.featured } : x)));
        } catch (e) { setError(e.message); }
    }

    async function confirmDelete() {
        try {
            await del(`/projects/${deleting.id}`);
            setProjects(projects.filter((p) => p.id !== deleting.id));
            setToast('Project deleted');
        } catch (e) { setError(e.message); }
        setDeleting(null);
    }

    return (
        <>
            <div className="admin-head">
                <h1>Projects</h1>
                <PixelButton to="/admin/projects/new" label="+ Add project" />
            </div>
            {error && <p className="admin-error">{error}</p>}
            {!projects ? <p className="admin-empty">Loading…</p> : (
                <div className="data-table" role="table">
                    <div className="data-row head projects-grid" role="row">
                        <span />
                        <span>Cover</span>
                        <span>Title</span>
                        <span>Status</span>
                        <span>Featured</span>
                        <span>Actions</span>
                    </div>
                    {projects.length === 0 && <p className="admin-empty">No projects yet. Add your first one.</p>}
                    {projects.map((p) => (
                        <div
                            key={p.id}
                            className={`data-row projects-grid ${dragId === p.id ? 'dragging' : ''}`}
                            role="row"
                            draggable
                            onDragStart={() => setDragId(p.id)}
                            onDragOver={(e) => dragOver(e, p.id)}
                            onDrop={drop}
                            onDragEnd={() => setDragId(null)}
                        >
                            <span className="admin-drag" title="Drag to reorder">::</span>
                            {p.cover ? <img className="admin-thumb" src={p.cover} alt="" /> : <span className="admin-thumb">COVER</span>}
                            <strong>{p.title}</strong>
                            <span><span className="admin-chip">{p.status === 'published' ? 'Published' : 'Draft'}</span></span>
                            <span>
                                <button type="button" className={`admin-chip ${p.featured ? 'on' : 'off'}`} onClick={() => toggleFeatured(p)}>
                                    {p.featured ? 'On' : 'Off'}
                                </button>
                            </span>
                            <span className="admin-actions">
                                <Link className="admin-link" to={`/admin/projects/${p.id}`}>Edit</Link>
                                <button type="button" className="admin-link muted" onClick={() => setDeleting(p)}>Delete</button>
                            </span>
                        </div>
                    ))}
                </div>
            )}
            {deleting && (
                <ConfirmModal title={`Delete "${deleting.title}"?`} message="This can't be undone." onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
            )}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </>
    );
}
export default AdminProjects;
