import { Link } from 'react-router-dom';
import './PixelButton.css';
function PixelButton({ onClick, label, full, to, icon, href }) {
    const className = `pixel-button pixel-brackets ${full ? 'full' : ''}`;
    if (to) {
        return (
            <Link to={to} className={className} onClick={onClick}>
                {icon}{label}
            </Link>
        );
    }else if (href) {
        return (
            <a href={href} className={className} onClick={onClick} target="_blank" rel="noopener noreferrer">
                {icon}{label}
            </a>
        );
    }else{
    return (
        <button className={className} onClick={onClick}>
            {icon}{label}
        </button>
    );}
}

export default PixelButton;