import './Footer.css';
import { Link } from 'react-router-dom';
function Footer({variant}) { 
    return (<footer className={`footer ${variant ? variant : ''}`}>
        <span>&copy; {new Date().getFullYear()} Kleinschmit.ca</span>
        <Link to="/privacy">Privacy Policy</Link>
        <a target="_blank" rel="noopener noreferrer" href="https://github.com/penguin2044">GitHub</a>
        <a target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/jessekleinschmit/">LinkedIn</a>
        <a rel="noopener noreferrer" href="mailto:jesse@kleinschmit.ca">Email</a>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
    </footer>)
}
export default Footer;