import './MobileMenu.css';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import PixelButton from './PixelButton.jsx';
import { useContent } from '../context/ContentContext.jsx';

// Full-screen phone menu. NavBar decides when it's open.
// isPlain = links go to sections of the plain view page (works from any page).
function MobileMenu({ open, onClose, isPlain }) {
    const resume = useContent().content['contact.resume']; // uploaded PDF
    if (!open) return null;

    const pages = isPlain
        ? [['Projects', '/plainView#projects'], ['Services', '/plainView#services'], ['About', '/plainView#about'], ['Skills', '/plainView#skills'], ['Contact', '/plainView#contact']]
        : [['Projects', '/projects'], ['Services', '/services'], ['About', '/about'], ['Skills', '/skills'], ['Contact', '/contact']];

    // drawn straight into <body> so the nav's blur can't trap it inside the 56px bar
    return createPortal(
        <div className="mobile-menu theme-glass" id="mobile-menu">
            <span className="mobile-menu-label">Menu</span>
            <ul className="mobile-menu-pages">
                {pages.map(([text, href]) => (
                    <li key={text}>
                        <Link to={href} onClick={onClose}>{text}</Link>
                    </li>
                ))}
            </ul>

            <div className="mobile-menu-buttons">
                {isPlain
                    ? <PixelButton to="/plainView#start-project" label="Start a project" full onClick={onClose} />
                    : <PixelButton to="/start-a-project" label="Start a project" full onClick={onClose} />}
                {resume && <PixelButton href={resume} newTab label="Resume" full />}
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
