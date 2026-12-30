import './RequestList.css';

// requests = [{ id, name, business, type, when, status: 'new' | 'replied' | 'won' | 'lost', unread }]
function RequestList({ requests, selectedId, onSelect }) {
    return (
        <ul className="request-list">
            {requests.map((r) => (
                <li key={r.id}>
                    <button
                        type="button"
                        className={`request-row ${r.id === selectedId ? 'selected' : ''}`}
                        onClick={() => onSelect(r.id)}
                    >
                        <span className={`request-dot ${r.unread ? 'unread' : ''}`} aria-label={r.unread ? 'Unread' : undefined} />
                        <span className="request-who">
                            <strong>{r.name} · {r.business || '—'}</strong>
                            <span>{r.type} · {r.when}</span>
                        </span>
                        <span className={`request-status ${r.status.toLowerCase()}`}>{r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span>
                    </button>
                </li>
            ))}
        </ul>
    );
}
export default RequestList;
