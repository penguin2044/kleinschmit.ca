import './MobileMenu.css';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import PixelButton from './PixelButton.jsx';

// Full-screen phone menu. NavBar decides when it's open.
// isPlain = links jump to sections on the plain page instead of changing pages.
function MobileMenu({ open, onClose, isPlain }) {
    if (!open) return null;

    const pages = isPlain
        ? [['Projects', '#projects'], ['Services', '#services'], ['About', '#about'], ['Skills', '#skills'], ['Contact', '#contact']]
        : [['Projects', '/projects'], ['Services', '/services'], ['About', '/about'], ['Skills', '/skills'], ['Contact', '/contact']];

    // drawn straight into <body> so the nav's blur can't trap it inside the 56px bar
    return createPortal(
        <div className="mobile-menu theme-glass" id="mobile-menu">
            <span className="mobile-menu-label">Menu</span>
            <ul className="mobile-menu-pages">
                {pages.map(([text, href]) => (
                    <li key={text}>
                        {isPlain
                            ? <a href={href} onClick={onClose}>{text}</a>
                            : <Link to={href} onClick={onClose}>{text}</Link>}
                    </li>
                ))}
            </ul>

            <div className="mobile-menu-buttons">
                {isPlain
                    ? <PixelButton href="#start-project" label="Start a project" full onClick={onClose} />
                    : <PixelButton to="/start-project" label="Start a project" full onClick={onClose} />}
                <PixelButton href="/resume.pdf" label="Resume" full />
            </div>
            {isPlain
                ? <PixelButton className="mobile-menu-switch" to="/" label="Map view" onClick={onClose}/>
                : <PixelButton className="mobile-menu-switch" to="/plainView" label={"Plain view"} onClick={onClose}/>}

            <p className="mobile-menu-contact">
                <a href="tel:4316885154">431-688-5154</a> · <a href="https://github.com/penguin2044" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="https://www.linkedin.com/in/jessekleinschmit/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </p>
        </div>,
        document.body
    );
}
export default MobileMenu;
