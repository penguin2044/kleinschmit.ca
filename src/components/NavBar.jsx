import { useState } from 'react'
import { Link } from 'react-router-dom'
import './NavBar.css'
import PixelButton from './PixelButton.jsx'
import MobileMenu from './MobileMenu.jsx'
import { useContent } from '../context/ContentContext.jsx'

function NavBar({ variant }) {
    const [open, setOpen] = useState(false);
    const resume = useContent().content['contact.resume']; // PDF uploaded in Admin > Site content > Contact links
    const isPlain = variant === 'plain';
    const links = isPlain
        ? [['Projects', '/plainView#projects'], ['About', '/plainView#about'], ['Skills', '/plainView#skills'], ['Contact', '/plainView#contact']]
        : [['Projects', '/projects'], ['About', '/about'], ['Skills', '/skills'], ['Contact', '/contact']];
    const brand = <><div className="logo-mark">JK</div><div><span>Jesse Kleinschmit</span> <span>Full Stack DEV // Winnipeg</span></div></>;

    return (<nav className={`navbar ${variant ? variant : ''}`}>
        <ul>
            <li>
                <Link to={isPlain ? '/plainView' : '/'}>{brand}</Link>
            </li>
            <li>
                <ul>
                    {links.map(([text, href]) => (
                        <li key={text}>
                            <Link to={href}>{text}</Link>
                        </li>
                    ))}
                </ul>
            </li>
            <li>
                <ul>
                    {isPlain
                        ? <li><Link to="/">Map View</Link></li>
                        : <li><Link to="/plainView">Plain View</Link></li>}
                    {resume && <li><a href={resume} target="_blank" rel="noopener noreferrer">Resume</a></li>}
                    {isPlain
                        ? <li><PixelButton to="/plainView#start-project" label="Start a Project" /></li>
                        : <li><PixelButton to="/start-a-project" label="Start a Project" /></li>}
                </ul>
            </li>
        </ul>

        {/* phone only: menu button + full-screen menu */}
        <button
            type="button"
            className="menu-button pixel-brackets"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
        >
            <span /><span /><span />
        </button>
        <MobileMenu open={open} onClose={() => setOpen(false)} isPlain={isPlain} />
    </nav>)
}
export default NavBar;