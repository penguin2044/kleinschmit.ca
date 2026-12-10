import { Link } from 'react-router-dom';
import './PixelButton.css';
function PixelButton({ onClick, label, full, to }) {
    const className = `pixel-button pixel-brackets ${full ? 'full' : ''}`;

    if (to) {
        return (
            <Link to={to} className={className} onClick={onClick}>
                {label}
            </Link>
        );
    }

    return (
        <button className={className} onClick={onClick}>
            {label}
        </button>
    );
}

export default PixelButton;