import Panel from '../../components/Panel.jsx';
import HeaderImage from '../../components/HeaderImage.jsx';
import PixelButton from '../../components/PixelButton.jsx';
import { EPhoto } from '../../edit/Editable.jsx';
import './panels.css';

// Shell for every place panel (Figma 06/07/08/13/14):
// optional landmark photo on top, then the body. Scrolls inside if it's taller than the screen.
export function PlacePanel({ photo, photoKey, photoAlt, photoHeight, caption, wide, children }) {
    return (
        <Panel className={`place-panel ${wide ? 'wide' : ''}`}>
            <div className="place-scroll">
                {photo !== undefined && (
                    <EPhoto k={photoKey}>
                        <div className="place-photo" style={photoHeight ? { '--photo-h': `${photoHeight}px` } : undefined}>
                            <HeaderImage src={photo} alt={photoAlt} />
                            {caption && <span className="place-caption">{caption}</span>}
                        </div>
                    </EPhoto>
                )}
                <div className="place-body">{children}</div>
            </div>
        </Panel>
    );
}

// Big title + the grey "place · note" line under it
export function PlaceTitle({ title, line, eyebrow }) {
    return (
        <header className="place-title">
            {eyebrow && <span className="place-eyebrow">{eyebrow}</span>}
            <h1>{title}</h1>
            {line && <p>{line}</p>}
        </header>
    );
}

// "Directions" button: opens Google Maps to the landmark
export function Directions({ to }) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${to}, Winnipeg, MB`)}`;
    return <PixelButton href={url} label="Directions" full />;
}

export const Divider = () => <hr className="place-divider" />;
export const Label = ({ children, right }) => (
    <div className="place-label"><span>{children}</span>{right && <span>{right}</span>}</div>
);
