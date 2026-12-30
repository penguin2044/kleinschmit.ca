import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminBar from '../components/AdminBar.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Toast from '../components/Toast.jsx';
import { useAdmin } from '../admin/AdminContext.jsx';
import { useEdit } from './EditContext.jsx';
import './edit.css';

// Bottom bar on the live site while logged in (Figma 09, 09b toast, 09c confirm)
function EditBar() {
    const { logout } = useAdmin();
    const { editing, dirty, publish, discard } = useEdit();
    const [asking, setAsking] = useState(false);
    const [toast, setToast] = useState('');
    const navigate = useNavigate();
    if (!editing) return null;

    return (
        <div className="edit-bar">
            <AdminBar
                dirty={dirty}
                onPublish={() => publish().then(() => setToast('Published! Your changes are live.')).catch((e) => setToast(e.message))}
                onDiscard={() => dirty && setAsking(true)}
                onLogout={() => logout().then(() => navigate('/'))}
            />
            {asking && (
                <ConfirmModal title="Discard changes?" message="Everything you changed since the last Publish goes back to how it was."
                    confirmLabel="Discard" onCancel={() => setAsking(false)}
                    onConfirm={() => discard().then(() => { setAsking(false); setToast('Changes discarded'); })} />
            )}
            {toast && <Toast message={toast} onDone={() => setToast('')} />}
        </div>
    );
}
export default EditBar;
