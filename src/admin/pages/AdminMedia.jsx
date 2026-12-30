import { useEffect, useState } from 'react';
import PixelButton from '../../components/PixelButton.jsx';
import MediaTile from '../../components/MediaTile.jsx';
import Modal from '../../components/Modal.jsx';
import TextField from '../../components/TextField.jsx';
import Toast from '../../components/Toast.jsx';
import UploadForm from '../UploadForm.jsx';
import { del, get, put } from '../api.js';

// Every uploaded file (Figma: 10g Media). Drop files on the dashed box or use + Upload.
function AdminMedia() {
    const [media, setMedia] = useState(null);
    const [uploadFile, setUploadFile] = useState(undefined); // undefined = closed, null = open with no file yet
    const [over, setOver] = useState(false);
    const [editing, setEditing] = useState(null);
    const [alt, setAlt] = useState('');
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');

    const load = () => get('/media').then(setMedia).catch((e) => setError(e.message));
    useEffect(() => { load(); }, []);

    function open(m) { setEditing(m); setAlt(m.alt_text || ''); setError(''); }

    async function saveAlt() {
        try {
            await put(`/media/${editing.id}`, { alt_text: alt });
            setEditing(null);
            setToast('Saved');
            load();
        } catch (e) { setError(e.message); }
    }

    async function remove(force = false) {
        try {
            await del(`/media/${editing.id}${force ? '?force=1' : ''}`);
            setEditing(null);
            setToast('Deleted');
            load();
        } catch (e) { setError(e.message); }
    }

    const usage = (m) => (m.used_in.length ? m.used_in.join(', ') : 'Not used');

    return (
        <>
            <div className="admin-head">
                <h1>Media</h1>
                <PixelButton label="+ Upload" onClick={() => setUploadFile(null)} />
            </div>
            <div
                className={`admin-drop ${over ? 'over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files[0]) setUploadFile(e.dataTransfer.files[0]); }}
            >
                Drag images here to upload
            </div>
            <div style={{ height: 10 }} />

            {!media ? <p className="admin-empty">Loading…</p> : media.length === 0 ? <p className="admin-empty">Nothing uploaded yet.</p> : (
                <div className="admin-media-grid">
                    {media.map((m) => (
                        <button type="button" key={m.id} className={`picker-item ${m.used_in.length ? '' : 'unused'}`} onClick={() => open(m)}>
                            <MediaTile src={m.mime_type?.startsWith('image/') ? m.file_path : null}
                                name={m.original_name || m.file_path.split('/').pop()} usedIn={usage(m)} />
                        </button>
                    ))}
                </div>
            )}

            {uploadFile !== undefined && (
                <Modal title="Upload image" onClose={() => setUploadFile(undefined)}>
                    <UploadForm file={uploadFile} onCancel={() => setUploadFile(undefined)}
                        onUploaded={() => { setUploadFile(undefined); setToast('Uploaded'); load(); }} />
                </Modal>
            )}

            {editing && (
                <Modal title={editing.original_name || 'File'} onClose={() => setEditing(null)}>
                    {editing.mime_type?.startsWith('image/') && <img className="upload-preview" src={editing.file_path} alt={editing.alt_text || ''} />}
                    <p className="content-summary">{editing.file_path} · {usage(editing)}{editing.width ? ` · ${editing.width}×${editing.height}` : ''}</p>
                    <TextField label="Alt text" value={alt} onChange={(e) => setAlt(e.target.value)} />
                    {error && <p className="admin-error">{error}</p>}
                    <div className="confirm-actions">
                        <button type="button" className="confirm-cancel" onClick={() => remove(error.startsWith('Used by'))}>
                            {error.startsWith('Used by') ? 'Delete anyway' : 'Delete'}
                        </button>
                        <button type="button" className="save-bar-save" onClick={saveAlt}>Save</button>
                    </div>
                </Modal>
            )}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </>
    );
}
export default AdminMedia;
