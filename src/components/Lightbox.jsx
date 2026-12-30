import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import CloseButton from './CloseButton.jsx';
import './Lightbox.css';
import useSwipe from '../hooks/useSwipe.js';

// Full-size screenshot popup (Figma: 05c).
// Arrow keys flip, Esc or clicking outside closes.
function Lightbox({ images, index, onChange, onClose, title }) {
    const count = images.length;
    const pad = (n) => String(n).padStart(2, '0');
    const go = (step) => onChange((index + step + count) % count);
    const swipe = useSwipe(() => go(1), () => go(-1));

    useEffect(() => {
        function onKey(e) {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowLeft') go(-1);
            if (e.key === 'ArrowRight') go(1);
        }
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden'; // stop the page scrolling behind
        return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    });

    const img = images[index];
    const caption = [title, img.alt_text].filter(Boolean).join(' — ');

    return createPortal(
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={caption} onClick={onClose}>
            <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <div className="lightbox-top">
                    <p className="lightbox-caption">{caption}</p>
                    <CloseButton onClick={onClose} />
                </div>
                <div className="lightbox-stage" {...(count > 1 ? swipe : {})}>
                    {count > 1 && <button type="button" className="lightbox-arrow prev" aria-label="Previous" onClick={() => go(-1)}>&lt;</button>}
                    <img src={img.file_path} alt={img.alt_text || ''} />
                    {count > 1 && <button type="button" className="lightbox-arrow next" aria-label="Next" onClick={() => go(1)}>&gt;</button>}
                </div>
                <p className="lightbox-count">{pad(index + 1)} // {pad(count)}</p>
                <p className="lightbox-hint">Esc or click outside to close // arrow keys to flip</p>
            </div>
        </div>,
        document.body
    );
}
export default Lightbox;
