import { useEffect, useState } from 'react';
import PixelButton from '../../components/PixelButton.jsx';
import Modal from '../../components/Modal.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import TextField from '../../components/TextField.jsx';
import Select from '../../components/Select.jsx';
import Toast from '../../components/Toast.jsx';
import { del, get, post, put } from '../api.js';

const GROUPS = ['Front end', 'Back end', 'Tools and databases'];

// Tags = your skills (Figma: 10h Tags). Groups match the Skills panel.
function AdminTags() {
    const [tags, setTags] = useState(null);
    const [form, setForm] = useState(null); // { id?, name, skills_group }
    const [deleting, setDeleting] = useState(null);
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');

    const load = () => get('/tags').then(setTags).catch((e) => setError(e.message));
    useEffect(() => { load(); }, []);

    async function save(e) {
        e.preventDefault();
        setError('');
        try {
            if (form.id) await put(`/tags/${form.id}`, form);
            else await post('/tags', form);
            setForm(null);
            setToast('Saved');
            load();
        } catch (err) { setError(err.message); }
    }

    async function confirmDelete() {
        try {
            await del(`/tags/${deleting.id}`);
            setToast('Tag deleted');
            load();
        } catch (err) { setError(err.message); }
        setDeleting(null);
    }

    return (
        <>
            <div className="admin-head">
                <h1>Tags</h1>
                <PixelButton label="+ Add tag" onClick={() => { setError(''); setForm({ name: '', skills_group: GROUPS[0] }); }} />
            </div>
            {error && !form && <p className="admin-error">{error}</p>}
            <div className="data-table" role="table">
                <div className="data-row head tags-grid" role="row">
                    <span>Tag</span><span>Skills group</span><span>Used in</span><span>Actions</span>
                </div>
                {(tags || []).map((t) => (
                    <div className="data-row tags-grid" role="row" key={t.id}>
                        <strong>{t.name}</strong>
                        <span className="content-summary">{t.skills_group}</span>
                        <span className="content-summary">{t.used_in ? `${t.used_in} project${t.used_in === 1 ? '' : 's'}` : '—'}</span>
                        <span className="admin-actions">
                            <button type="button" className="admin-link" onClick={() => { setError(''); setForm(t); }}>Edit</button>
                            <button type="button" className="admin-link muted" onClick={() => setDeleting(t)}>Delete</button>
                        </span>
                    </div>
                ))}
            </div>

            {form && (
                <Modal title={form.id ? 'Edit tag' : 'Add tag'} onClose={() => setForm(null)}>
                    <form className="upload-form" onSubmit={save}>
                        <TextField label="Tag name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        <Select label="Skills group" value={form.skills_group} options={GROUPS} firstOption="Pick a group"
                            onChange={(e) => setForm({ ...form, skills_group: e.target.value })} />
                        {error && <p className="admin-error">{error}</p>}
                        <div className="confirm-actions">
                            <button type="button" className="confirm-cancel" onClick={() => setForm(null)}>Cancel</button>
                            <button type="submit" className="save-bar-save">Save</button>
                        </div>
                    </form>
                </Modal>
            )}
            {deleting && (
                <ConfirmModal title={`Delete "${deleting.name}"?`}
                    message={deleting.used_in ? `It's used on ${deleting.used_in} project${deleting.used_in === 1 ? '' : 's'} and will be removed from them.` : "This can't be undone."}
                    onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
            )}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </>
    );
}
export default AdminTags;
