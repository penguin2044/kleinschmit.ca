import './MediaTile.css';

function MediaTile({ src, name, usedIn }) {
    return (
        <figure className="media-tile">
            {src ? <img src={src} alt={name} /> : <div className="media-placeholder">PHOTO</div>}
            <figcaption>
                <strong>{name}</strong>
                <span>{usedIn}</span>
            </figcaption>
        </figure>
    );
}
export default MediaTile;
