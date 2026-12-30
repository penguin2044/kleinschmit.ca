import './ListItem.css';

// Small admin list row: ":: RRC Polytech — Full Stack (2026)  ×"
// Used for education entries and other simple lists you can reorder / remove.
function ListItem({ text, onRemove }) {
    return (
        <div className="list-item">
            <span className="list-item-drag" aria-hidden="true">::</span>
            <span className="list-item-text">{text}</span>
            <button type="button" aria-label={`Remove ${text}`} onClick={onRemove}>×</button>
        </div>
    );
}
export default ListItem;
