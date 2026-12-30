import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TextField from '../../components/TextField.jsx';
import TextArea from '../../components/TextArea.jsx';
import Select from '../../components/Select.jsx';
import Toggle from '../../components/Toggle.jsx';
import PhotoField from '../../components/PhotoField.jsx';
import RepeatableItem from '../../components/RepeatableItem.jsx';
import SaveBar from '../../components/SaveBar.jsx';
import PixelButton from '../../components/PixelButton.jsx';
import Toast from '../../components/Toast.jsx';
import MediaPicker from '../MediaPicker.jsx';
import { sectionById } from '../contentSections.js';
import { get, put } from '../api.js';

// One Site content edit page, drawn from contentSections.js (Figma: 10d–10u)
function AdminContentEdit() {
    const { section: sectionId } = useParams();
    const section = sectionById(sectionId);
    const navigate = useNavigate();
    const [values, setValues] = useState(null);   // { key: value }
    const [lists, setLists] = useState(null);     // { listKey: [items] }
    const [saved, setSaved] = useState('');
    const [projects, setProjects] = useState([]);
    const [picker, setPicker] = useState(null);   // { accept, onPick }
    const [drag, setDrag] = useState(null);       // { listKey, index }
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');

    useEffect(() => {
        if (!section) return;
        get('/content').then((data) => {
            const v = Object.fromEntries((section.fields || []).map((f) => [f.key, data.content[f.key] ?? '']));
            const l = Object.fromEntries((section.lists || []).map((list) => [list.key, data.lists[list.key] || []]));
            setValues(v);
            setLists(l);
            setSaved(JSON.stringify([v, l]));
        }).catch((e) => setError(e.message));
        get('/projects').then(setProjects).catch(() => {});
    }, [section]);

    if (!section) return <p className="admin-empty">No such section. <Link to="/admin/content">Back to Site content</Link></p>;
    if (!values) return <p className="admin-empty">{error || 'Loading…'}</p>;

    const dirty = JSON.stringify([values, lists]) !== saved;
    const setValue = (key, value) => setValues({ ...values, [key]: value });
    const setItem = (listKey, i, field, value) =>
        setLists({ ...lists, [listKey]: lists[listKey].map((item, n) => (n === i ? { ...item, [field]: value } : item)) });

    // "See it in" / linked project choices
    const linkOptions = [
        { value: '', label: '— none —' },
        { value: '/projects', label: 'All projects' },
        ...projects.map((p) => ({ value: `/projects/${p.slug}`, label: p.title })),
    ];
    const linkLabel = (to) => linkOptions.find((o) => o.value === to)?.label || '';

    function dragOver(e, listKey, index) {
        e.preventDefault();
        if (!drag || drag.listKey !== listKey || drag.index === index) return;
        const items = [...lists[listKey]];
        items.splice(index, 0, items.splice(drag.index, 1)[0]);
        setLists({ ...lists, [listKey]: items });
        setDrag({ listKey, index });
    }

    async function save() {
        setError('');
        try {
            if (section.fields?.length) await put('/content', values);
            for (const list of section.lists || []) {
                // drop completely empty items before saving
                const items = lists[list.key].filter((item) => Object.values(item).some((v) => v && String(v.to ?? v).trim() !== ''));
                await put(`/lists/${list.key}`, { items });
            }
            setSaved(JSON.stringify([values, lists]));
            setToast('Saved');
        } catch (e) {
            setError(e.message);
        }
    }

    function renderField(f, value, onChange, id) {
        const type = f.type || 'text';
        if (type === 'textarea') return <TextArea id={id} label={f.label} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
        if (type === 'toggle') {
            const current = f.options.find(([v]) => v === value)?.[1] || f.options[0][1];
            return <Toggle label={f.label} options={f.options.map(([, text]) => text)} value={current}
                onChange={(text) => onChange(f.options.find(([, t]) => t === text)[0])} />;
        }
        if (type === 'photo' || type === 'file') {
            const isImage = value && !/\.pdf$/i.test(value);
            return (
                <div>
                    <PhotoField label={f.label} src={isImage ? value : ''} onChoose={() => setPicker({ accept: type === 'file' ? 'any' : 'image', onPick: (m) => onChange(m.file_path) })} />
                    {value && <button type="button" className="admin-link muted photo-clear" onClick={() => onChange('')}>{type === 'file' ? `Remove ${value.split('/').pop()}` : 'Remove photo'}</button>}
                </div>
            );
        }
        if (type === 'link') {
            return <Select id={id} label={f.label} value={value?.to || ''} options={linkOptions} firstOption="— none —"
                onChange={(e) => onChange(e.target.value ? { label: linkLabel(e.target.value), to: e.target.value } : null)} />;
        }
        return <TextField id={id} label={f.label} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    }

    return (
        <>
            <div className="admin-crumb"><Link to="/admin/content">Site content</Link><span>›</span><span>{section.name}</span></div>
            <div className="admin-head">
                <h1>{section.name}</h1>
                <PixelButton href={section.view} label="View on site" />
            </div>
            {error && <p className="admin-error">{error}</p>}

            <div className="admin-form">
                {(section.fields || []).map((f) => (
                    <div key={f.key}>{renderField(f, values[f.key], (v) => setValue(f.key, v), `field-${f.key}`)}</div>
                ))}

                {(section.lists || []).map((list) => (
                    <div key={list.key} className="admin-stack">
                        <span className="admin-label">{list.label} · {lists[list.key].length}</span>
                        <div className="admin-list">
                            {lists[list.key].map((item, i) => (
                                <div key={i} draggable
                                    onDragStart={() => setDrag({ listKey: list.key, index: i })}
                                    onDragOver={(e) => dragOver(e, list.key, i)}
                                    onDragEnd={() => setDrag(null)}
                                    className={drag && drag.listKey === list.key && drag.index === i ? 'dragging' : ''}>
                                    <RepeatableItem onRemove={() => setLists({ ...lists, [list.key]: lists[list.key].filter((_, n) => n !== i) })}>
                                        {list.fields.map((f) => (
                                            <div key={f.name}>{renderField(f, item[f.name], (v) => setItem(list.key, i, f.name, v), `${list.key}-${i}-${f.name}`)}</div>
                                        ))}
                                    </RepeatableItem>
                                </div>
                            ))}
                        </div>
                        <button type="button" className="admin-drop" onClick={() => setLists({ ...lists, [list.key]: [...lists[list.key], {}] })}>
                            + Add {list.itemName}
                        </button>
                    </div>
                ))}

                <SaveBar dirty={dirty} onCancel={() => navigate('/admin/content')} onSave={save} />
            </div>

            {picker && <MediaPicker accept={picker.accept} onClose={() => setPicker(null)} onPick={(m) => { picker.onPick(m); setPicker(null); }} />}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </>
    );
}
export default AdminContentEdit;
