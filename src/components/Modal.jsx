import { createPortal } from 'react-dom';
import './Modal.css';

// Popup box. Clicking the dark background or ✕ calls onClose.
function Modal({ title, onClose, children, width = 460 }) {
    return createPortal(
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" role="dialog" aria-modal="true" aria-label={title}
                 style={{ width }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button type="button" aria-label="Close" onClick={onClose}>✕</button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
}
export default Modal;
