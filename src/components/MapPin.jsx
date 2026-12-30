import './MapPin.css'
import { Link } from 'react-router-dom'

const EDGE_X = 60;  // how close the hint can get to the left/right edge
const EDGE_Y = 24;  // how close to the top/bottom edge
const GAP = 28;     // space between pin and hint when the pin is on screen

// top    = how close the hint can get to the top (pass the nav height so it doesn't hide under it)
// bottom = where the visible map ends (e.g. the top of a card covering the bottom on phones)
// below  = put the label under the pin instead of beside it (when pins sit close together)
function MapPin({ label, to, x, y, top = EDGE_Y, bottom = window.innerHeight, below = false }) {
    const w = window.innerWidth;
    const onScreen = x >= 0 && x <= w && y >= 0 && y <= bottom;

    // on screen: hint sits beside (or under) the pin. off screen: hint sticks to the edge
    const hintX = onScreen ? x + (below ? 16 : GAP) : Math.min(Math.max(x, EDGE_X), w - EDGE_X);
    const hintY = onScreen ? y + (below ? GAP + 12 : 0) : Math.min(Math.max(y, top), bottom - EDGE_Y);

    // angle from the hint to the pin, so the arrow always points at it
    const angle = Math.atan2(y - hintY, x - hintX) * 180 / Math.PI;

    return (
        <>
            <Link to={to} className="map-pin" aria-label={label} style={{ left: x, top: y }}>
                <span className="halo" />
                <span className="core" />
            </Link>

            <Link
                to={to}
                className={`edge-hint ${onScreen ? 'beside' : 'edge'} ${onScreen && below ? 'below' : ''}`}
                style={{ left: hintX, top: hintY }}
                tabIndex={-1}
                aria-hidden="true"
            >
                <span>{label}</span>
                <span className="arrow" style={{ transform: `rotate(${angle}deg)` }} />
            </Link>
        </>
    );
}
export default MapPin;