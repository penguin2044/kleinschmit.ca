import Panel from './Panel.jsx';
import './RequestDetail.css';

// values match the database (lowercase); labels are what you see
const STATUSES = [['new', 'New'], ['replied', 'Replied'], ['won', 'Won'], ['lost', 'Lost']];

// request = { name, business, email, phone, needs: [], budget, timeline, message, status, notes }
function RequestDetail({ request, onStatusChange, onNotesChange }) {
    const r = request;
    return (
        <Panel className="request-detail">
            <h2>{r.name} · {r.business || '—'}</h2>
            <p className="request-contact">
                <a href={`mailto:${r.email}`}>{r.email}</a>
                {r.phone && <> · <a href={`tel:${r.phone}`}>{r.phone}</a></>}
            </p>
            {r.needs && r.needs.length > 0 && (
                <div className="request-needs">
                    {r.needs.map((n) => <span key={n}>{n}</span>)}
                </div>
            )}
            {(r.budget || r.timeline) && (
                <p className="request-meta">
                    {r.budget && `Budget: ${r.budget}`}{r.budget && r.timeline && ' · '}{r.timeline && `Timeline: ${r.timeline}`}
                </p>
            )}
            <p className="request-message">{r.message}</p>

            <label className="request-status-row">
                Status
                <select value={String(r.status).toLowerCase()} onChange={(e) => onStatusChange(e.target.value)}>
                    {STATUSES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
            </label>

            <label className="request-notes">
                Private notes
                <textarea value={r.notes || ''} onChange={(e) => onNotesChange(e.target.value)} rows={4} />
            </label>
        </Panel>
    );
}
export default RequestDetail;
