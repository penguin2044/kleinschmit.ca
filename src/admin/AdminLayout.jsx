import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import { useAdmin } from './AdminContext.jsx';
import './admin.css';

// Frame for every /admin page: sidebar on the left, the page on the right.
// Not logged in? You get sent to the login page.
function AdminLayout() {
    const { me, logout } = useAdmin();
    const navigate = useNavigate();

    if (me.loading) return <p className="admin-loading">Loading…</p>;
    if (!me.loggedIn) return <Navigate to="/admin/login" replace />;

    return (
        <div className="admin">
            <Sidebar unread={me.unread} onLogout={async () => { await logout(); navigate('/admin/login'); }} />
            <main className="admin-main">
                <Outlet />
            </main>
        </div>
    );
}
export default AdminLayout;
