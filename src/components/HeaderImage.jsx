import './HeaderImage.css';

// Landmark picture at the top of a panel. Shows a placeholder until there's a src.
function HeaderImage({ src, alt = '' }) {
    if (!src) return <div className="header-image placeholder">Landmark illustration</div>;
    return <img className="header-image" src={src} alt={alt} />;
}
export default HeaderImage;
