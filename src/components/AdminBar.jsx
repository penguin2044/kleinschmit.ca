import { Link } from 'react-router-dom';
import './AdminBar.css';
import PixelButton from './PixelButton.jsx';

// Bar shown on the live site when you're logged in and in edit mode
function AdminBar({ dirty, onPublish, onDiscard, onLogout }) {
    return (
        <div className="admin-bar">
            <span className="admin-bar-tag">Edit mode: ON</span>
            {dirty && <span>Unsaved changes</span>}
            <PixelButton label="Publish changes" onClick={onPublish} />
            <button type="button" className="admin-bar-link strong" onClick={onDiscard}>Discard</button>
            <Link className="admin-bar-link" to="/admin">Dashboard</Link>
            <button type="button" className="admin-bar-link" onClick={onLogout}>Log out</button>
        </div>
    );
}
export default AdminBar;
