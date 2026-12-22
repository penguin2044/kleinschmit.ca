import './Panel.css';

// Frosted glass box used for cards on the map (intro card, search, etc.)
function Panel({ children, className = '' }) {
    return <div className={`panel ${className}`}>{children}</div>;
}
export default Panel;
