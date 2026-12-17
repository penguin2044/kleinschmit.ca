import './MapPin.css'
import { Link } from 'react-router-dom'
function MapPin({ label, to}){
    return  (
        <Link to={to} className="map-pin" aria-label={label} >
            <div className="halo" />
            <div className="core" />
        </Link>
    )
}
export default MapPin;