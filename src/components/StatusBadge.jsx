import './StatusBadge.css';

// "■ Open now · Available for work"
function StatusBadge({ open = true, text }) {
    return (
        <span className={`status-badge ${open ? 'open' : 'closed'}`}>
            <span className="status-dot">■</span> {text}
        </span>
    );
}
export default StatusBadge;
