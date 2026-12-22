import { useState } from 'react'
import { Link } from 'react-router-dom'
import './NavBar.css'
import PixelButton from './PixelButton.jsx'
import MobileMenu from './MobileMenu.jsx'

function NavBar({ variant }) {
    const [open, setOpen] = useState(false);
    const isPlain = variant === 'plain';
    const links = isPlain
        ? [['Projects', '#projects'], ['About', '#about'], ['Skills', '#skills'], ['Contact', '#contact']]
        : [['Projects', '/projects'], ['About', '/about'], ['Skills', '/skills'], ['Contact', '/contact']];
    const brand = <><div className="logo-mark">JK</div><div><span>Jesse Kleinschmit</span> <span>Full Stack DEV // Winnipeg</span></div></>;

    return (<nav className={`navbar ${variant ? variant : ''}`}>
        <ul>
            <li>
                {isPlain ? <a href="#">{brand}</a> : <Link to="/">{brand}</Link>}
            </li>
            <li>
                <ul>
                    {links.map(([text, href]) => (
                        <li key={text}>
                            {isPlain ? <a href={href}>{text}</a> : <Link to={href}>{text}</Link>}
                        </li>
                    ))}
                </ul>
            </li>
            <li>
                <ul>
                    {isPlain
                        ? <li><Link to="/">Map View</Link></li>
                        : <li><Link to="/plainView">Plain View</Link></li>}
                    <li><a href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume</a></li>
                    {isPlain
                        ? <li><PixelButton href="#start-project" label="Start a Project" /></li>
                        : <li><PixelButton to="/start-project" label="Start a Project" /></li>}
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