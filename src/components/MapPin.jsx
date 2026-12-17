import './MapPin.css'
import { Link } from 'react-router-dom'

const EDGE_X = 60;  // how close the hint can get to the left/right edge
const EDGE_Y = 24;  // how close to the top/bottom edge
const GAP = 28;     // space between pin and hint when the pin is on screen

function MapPin({ label, to, x, y }) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const onScreen = x >= 0 && x <= w && y >= 0 && y <= h;

    // on screen: hint sits beside the pin. off screen: hint sticks to the edge
    const hintX = onScreen ? x + GAP : Math.min(Math.max(x, EDGE_X), w - EDGE_X);
    const hintY = onScreen ? y : Math.min(Math.max(y, EDGE_Y), h - EDGE_Y);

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
                className={`edge-hint ${onScreen ? 'beside' : 'edge'}`}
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