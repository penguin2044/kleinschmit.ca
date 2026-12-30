import { useEffect, useState } from 'react';
import Modal from '../components/Modal.jsx';
import MediaTile from '../components/MediaTile.jsx';
import UploadForm from './UploadForm.jsx';
import { get } from './api.js';

// "Choose from Media" popup. Click a file to pick it, or upload a new one right here.
// accept = 'image' (default) or 'any' (lets PDFs through, for the resume)
function MediaPicker({ onPick, onClose, accept = 'image' }) {
    const [media, setMedia] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => { get('/media').then(setMedia).catch(() => setMedia([])); }, []);
    const shown = (media || []).filter((m) => accept === 'any' || m.mime_type?.startsWith('image/'));

    return (
        <Modal title="Choose from Media" onClose={onClose} width={760}>
            {uploading ? (
                <UploadForm onCancel={() => setUploading(false)} onUploaded={(m) => onPick(m)} />
            ) : (
                <>
                    <button type="button" className="admin-drop" onClick={() => setUploading(true)}>+ Upload new</button>
                    {!media ? <p className="admin-empty">Loading…</p> : shown.length === 0 ? (
                        <p className="admin-empty">Nothing uploaded yet.</p>
                    ) : (
                        <div className="admin-media-grid picker">
                            {shown.map((m) => (
                                <button type="button" key={m.id} className="picker-item" onClick={() => onPick(m)}>
                                    <MediaTile src={m.mime_type?.startsWith('image/') ? m.file_path : null} name={m.original_name || m.file_path} usedIn={m.alt_text || ''} />
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}
        </Modal>
    );
}
export default MediaPicker;
