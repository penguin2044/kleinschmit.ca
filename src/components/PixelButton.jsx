import { Link } from 'react-router-dom';
import './PixelButton.css';

// newTab = open href in a new tab even when it's on this site (e.g. the resume PDF)
function PixelButton({ onClick, label, full, to, icon, href, newTab }) {
    const className = `pixel-button pixel-brackets ${full ? 'full' : ''} ${icon ? 'has-icon' : ''}`;

    if (to) {
        return (
            <Link to={to} className={className} onClick={onClick}>
                {icon}{label}
            </Link>
        );
    } else if (href) {
        const external = href.startsWith('http') || newTab;
        return (
            <a
                href={href}
                className={className}
                onClick={onClick}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
            >
                {icon}{label}
            </a>
        );
    } else {
        return (
            <button className={className} onClick={onClick}>
                {icon}{label}
            </button>
        );
    }
}

export default PixelButton;