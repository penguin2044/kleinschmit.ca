import { NavLink } from 'react-router-dom';
import './Sidebar.css';

// Admin side menu. NavLink adds the "active" class to the page you're on.
const DEFAULT_ITEMS = [
    ['Projects', '/admin'],
    ['Site content', '/admin/content'],
    ['Media', '/admin/media'],
    ['Tags', '/admin/tags'],
];

function Sidebar({ items = DEFAULT_ITEMS }) {
    return (
        <aside className="sidebar">
            <span className="sidebar-title">kleinschmit.ca admin</span>
            <nav>
                {items.map(([text, to]) => (
                    <NavLink key={to} to={to} end>{text}</NavLink>
                ))}
            </nav>
        </aside>
    );
}
export default Sidebar;
