import { useState } from 'react';
import { useContent } from '../context/ContentContext.jsx';
import { useEdit } from './EditContext.jsx';
import MediaPicker from '../admin/MediaPicker.jsx';
import '../admin/admin.css';
import './edit.css';

// Text from Site content that you can edit in place when logged in.
//   <E k="about.place_line" fallback="St. Boniface · ..." />   multiline = textarea
// Hover: dashed outline + "Edit". Click: type, then click away (or Enter) to save as a draft.
export function E({ k, fallback = '', multiline = false }) {
    const { content } = useContent();
    const { editing, drafts, saveText } = useEdit();
    const value = (k in drafts ? drafts[k] : content[k]) || fallback;
    const [text, setText] = useState(null); // null = not typing

    if (!editing) return value;
    if (text !== null) {
        const done = () => { if (text !== value) saveText(k, text); setText(null); };
        const props = {
            className: 'edit-input', value: text, autoFocus: true,
            onChange: (e) => setText(e.target.value), onBlur: done,
            onKeyDown: (e) => {
                if (e.key === 'Escape') setText(null);
                if (e.key === 'Enter' && !multiline) e.currentTarget.blur();
            },
            onClick: (e) => { e.preventDefault(); e.stopPropagation(); },
        };
        return multiline ? <textarea rows={5} {...props} /> : <input {...props} />;
    }
    return (
        <span className={`edit-text ${k in drafts ? 'drafted' : ''}`} role="button" tabIndex={0}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setText(value); }}
            onKeyDown={(e) => { if (e.key === 'Enter') setText(value); }}>
            {value || <em className="edit-empty">Empty — click to add</em>}
            <span className="edit-chip">Edit</span>
        </span>
    );
}

// Photo from Site content with Replace / Remove buttons in edit mode
//   inline = small photo: Replace / Remove sit beside it as buttons (Figma 09 About photo)
export function EPhoto({ k, children, inline = false }) {
    const { editing, saveText } = useEdit();
    const [picking, setPicking] = useState(false);
    if (!editing) return children;
    return (
        <div className={`edit-photo ${inline ? 'inline' : ''}`}>
            {children}
            <div className="edit-photo-buttons">
                <button type="button" onClick={() => setPicking(true)}>Replace</button>
                <button type="button" onClick={() => saveText(k, '')}>Remove</button>
            </div>
            {picking && <MediaPicker onClose={() => setPicking(false)} onPick={(m) => { saveText(k, m.file_path); setPicking(false); }} />}
        </div>
    );
}
