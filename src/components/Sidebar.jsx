import { NavLink, Link } from 'react-router-dom';
import './Sidebar.css';

// Admin side menu. NavLink adds the "active" class to the page you're on.
const PAGES = [
    ['Projects', '/admin'],
    ['Site content', '/admin/content'],
    ['Media', '/admin/media'],
    ['Tags', '/admin/tags'],
];

function Sidebar({ unread = 0, onLogout }) {
    return (
        <aside className="sidebar">
            <span className="sidebar-title">kleinschmit.ca admin</span>
            <nav>
                {PAGES.map(([text, to]) => (
                    <NavLink key={to} to={to} end>{text}</NavLink>
                ))}
                <NavLink to="/admin/messages">Messages{unread > 0 && ` (${unread})`}</NavLink>
                <Link to="/">View site</Link>
                <button type="button" onClick={onLogout}>Log out</button>
            </nav>
        </aside>
    );
}
export default Sidebar;
