import { useState } from 'react';
import TextField from '../components/TextField.jsx';
import { api } from './api.js';

// Pick a file + write its alt text, then upload. Used on the Media page and in the picker.
// onUploaded(media) gets the new row from the server.
function UploadForm({ file: startFile, onUploaded, onCancel }) {
    const [file, setFile] = useState(startFile || null);
    const [alt, setAlt] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const isImage = file?.type.startsWith('image/');

    async function upload(e) {
        e.preventDefault();
        if (!file) return setError('Choose a file first');
        setBusy(true);
        setError('');
        const form = new FormData();
        form.append('file', file);
        form.append('alt_text', alt);
        try {
            onUploaded(await api('/media', { method: 'POST', form }));
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <form className="upload-form" onSubmit={upload}>
            <label className="admin-drop">
                {file ? file.name : 'Choose an image or PDF'}
                <input type="file" accept="image/*,application/pdf" hidden onChange={(e) => setFile(e.target.files[0] || null)} />
            </label>
            {file && isImage && <img className="upload-preview" src={URL.createObjectURL(file)} alt="" />}
            <TextField label={isImage ? 'Alt text (for screen readers)' : 'Description (optional)'} value={alt} onChange={(e) => setAlt(e.target.value)}
                placeholder={isImage ? 'e.g. Shop home page with a product grid' : ''} />
            {error && <p className="admin-error">{error}</p>}
            <div className="confirm-actions">
                <button type="button" className="confirm-cancel" onClick={onCancel}>Cancel</button>
                <button type="submit" className="save-bar-save" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
            </div>
        </form>
    );
}
export default UploadForm;
