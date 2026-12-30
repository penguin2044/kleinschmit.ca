import PixelButton from './PixelButton.jsx';
import './PhotoField.css';

// Admin field: thumbnail + "Choose from Media" button
function PhotoField({ label, src, onChoose }) {
    return (
        <div className="photo-field">
            <span className="photo-field-label">{label}</span>
            <div className="photo-field-row">
                {src ? <img src={src} alt="" /> : <div className="photo-field-empty">PHOTO</div>}
                <PixelButton label="Choose from Media" onClick={onChoose} />
            </div>
        </div>
    );
}
export default PhotoField;
