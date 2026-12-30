import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SECTIONS } from '../contentSections.js';
import { get } from '../api.js';

// List of every editable part of the site, grouped by place on the map (Figma: 10c Site content)
function AdminSiteContent() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => { get('/content').then(setData).catch((e) => setError(e.message)); }, []);

    // newest edit among the section's keys
    function lastEdited(section) {
        if (section.id === 'availability' && data) {
            return data.content['availability.open'] === 'false' ? 'Closed' : 'Open now';
        }
        const dates = (section.fields || []).map((f) => data?.updated[f.key]).filter(Boolean).map((d) => new Date(d));
        if (!dates.length) return '—';
        return new Date(Math.max(...dates)).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
    }

    let lastGroup = null;
    return (
        <>
            <div className="admin-head"><h1>Site content</h1></div>
            {error && <p className="admin-error">{error}</p>}
            <div className="data-table" role="table">
                <div className="data-row head content-grid" role="row">
                    <span>Section</span><span>What you can edit</span><span>Last edited</span><span>Actions</span>
                </div>
                {SECTIONS.map((s) => {
                    const groupRow = s.group !== lastGroup ? <div className="content-group" key={`g-${s.group}`}>{s.group}</div> : null;
                    lastGroup = s.group;
                    return [
                        groupRow,
                        <div className="data-row content-grid" role="row" key={s.id}>
                            <strong>{s.name}</strong>
                            <span className="content-summary">{s.summary}</span>
                            <span className="content-summary">{data ? lastEdited(s) : '…'}</span>
                            <Link className="admin-link" to={`/admin/content/${s.id}`}>Edit</Link>
                        </div>,
                    ];
                })}
            </div>
        </>
    );
}
export default AdminSiteContent;
