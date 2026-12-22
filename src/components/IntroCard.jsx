import './IntroCard.css';
import Panel from './Panel.jsx';
import PixelButton from './PixelButton.jsx';
import StatusBadge from './StatusBadge.jsx';

function IntroCard({ name, tagline, open, statusText, hint, links = [] }) {
    return (
        <Panel className="intro-card">
            <h1>{name}</h1>
            <p className="intro-tagline">{tagline}</p>
            <StatusBadge open={open} text={statusText} />
            <p className="intro-hint">{hint}</p>
            <div className="intro-buttons">
                <PixelButton to="/projects" label="See my work" />
                <PixelButton href="/resume.pdf" label="Resume" />
            </div>
            <div className="intro-links">
                {links.map(([text, href]) => (
                    <a key={text} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{text}</a>
                ))}
            </div>
        </Panel>
    );
}
export default IntroCard;
