import { useEffect, useRef, useState } from 'react';
import RequestList from '../../components/RequestList.jsx';
import RequestDetail from '../../components/RequestDetail.jsx';
import PixelButton from '../../components/PixelButton.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import Toast from '../../components/Toast.jsx';
import { del, get, put } from '../api.js';
import { useAdmin } from '../AdminContext.jsx';

const FILTERS = [['', 'All'], ['new', 'New'], ['replied', 'Replied'], ['won', 'Won'], ['lost', 'Lost']];

const when = (date) => {
    const d = new Date(date);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return 'Today';
    return d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
};

// Inbox for both forms (Figma: 10i Messages)
function AdminMessages() {
    const { refresh } = useAdmin();
    const [filter, setFilter] = useState('');
    const [list, setList] = useState(null);
    const [open, setOpen] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');
    const notesTimer = useRef(null);

    const load = () => get(`/messages${filter ? `?status=${filter}` : ''}`).then(setList).catch((e) => setError(e.message));
    useEffect(() => { load(); }, [filter]);

    async function select(id) {
        try {
            const m = await get(`/messages/${id}`); // opening marks it read
            setOpen(m);
            setList((l) => l.map((x) => (x.id === id ? { ...x, unread: false } : x)));
            refresh(); // updates "Messages (n)" in the sidebar
        } catch (e) { setError(e.message); }
    }

    async function setStatus(status) {
        const m = await put(`/messages/${open.id}`, { status });
        setOpen(m);
        setList((l) => l.map((x) => (x.id === m.id ? { ...x, status: m.status } : x)));
    }

    // notes save themselves 0.8 s after you stop typing
    function setNotes(notes) {
        setOpen({ ...open, notes });
        clearTimeout(notesTimer.current);
        const id = open.id;
        notesTimer.current = setTimeout(() => {
            put(`/messages/${id}`, { notes }).then(() => setToast('Notes saved')).catch((e) => setError(e.message));
        }, 800);
    }

    async function confirmDelete() {
        await del(`/messages/${open.id}`).catch((e) => setError(e.message));
        setDeleting(false);
        setOpen(null);
        load();
        refresh();
    }

    const rows = (list || []).map((m) => ({
        id: m.id, name: m.name, business: m.business, status: m.status, unread: m.unread,
        type: m.type === 'contact' ? 'Contact' : 'Project request', when: when(m.created_at),
    }));

    return (
        <>
            <div className="admin-head"><h1>Messages</h1></div>
            <div className="admin-filters">
                {FILTERS.map(([value, label]) => (
                    <button type="button" key={label} className={`admin-chip ${filter === value ? 'on' : ''}`} onClick={() => setFilter(value)}>{label}</button>
                ))}
            </div>
            {error && <p className="admin-error">{error}</p>}
            <div className="admin-messages">
                <div>
                    {!list ? <p className="admin-empty">Loading…</p> : rows.length === 0 ? <p className="admin-empty">No messages here.</p> : (
                        <RequestList requests={rows} selectedId={open?.id} onSelect={select} />
                    )}
                </div>
                {open && (
                    <div className="admin-stack">
                        <RequestDetail
                            request={{ ...open, message: open.body, phone: null }}
                            onStatusChange={(s) => setStatus(s).catch((e) => setError(e.message))}
                            onNotesChange={setNotes}
                        />
                        <div className="admin-message-actions">
                            <PixelButton href={`mailto:${open.email}?subject=${encodeURIComponent('Re: your message on kleinschmit.ca')}`} label="Reply by email" />
                            <button type="button" className="pixel-button pixel-brackets danger" onClick={() => setDeleting(true)}>Delete</button>
                        </div>
                    </div>
                )}
            </div>
            {deleting && <ConfirmModal title="Delete this message?" message="This can't be undone." onConfirm={confirmDelete} onCancel={() => setDeleting(false)} />}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </>
    );
}
export default AdminMessages;
