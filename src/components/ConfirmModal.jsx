import Modal from './Modal.jsx';
import './ConfirmModal.css';

// "Delete this message?" style popup
function ConfirmModal({ title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
    return (
        <Modal title={title} onClose={onCancel} width={400}>
            <p className="confirm-message">{message}</p>
            <div className="confirm-actions">
                <button type="button" className="confirm-cancel" onClick={onCancel}>Cancel</button>
                <button type="button" className="confirm-danger" onClick={onConfirm}>{confirmLabel}</button>
            </div>
        </Modal>
    );
}
export default ConfirmModal;
