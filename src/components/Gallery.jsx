import { useEffect, useRef } from 'react';
import './Gallery.css';
import useSwipe from '../hooks/useSwipe.js';

// Project screenshots: big main image + thumbnail strip (Figma: 16b / 05b).
//   images  = [{ file_path, alt_text }]
//   index   = which one is showing,  onChange(i) = pick another
//   onOpen  = click the main image (opens the lightbox)
//   card    = side-card layout (Figma 05b): thumbs on one row, "01 // 04" + dots + arrows under them
function Gallery({ images, index, onChange, onOpen, card = false }) {
    const strip = useRef(null);
    const count = images.length;
    const pad = (n) => String(n).padStart(2, '0');
    const go = (step) => onChange((index + step + count) % count);
    const swipe = useSwipe(() => go(1), () => go(-1)); // swipe the big screenshot

    // keep the active thumbnail in view when there are more than fit
    useEffect(() => {
        const thumb = strip.current?.children[index];
        thumb?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }, [index]);

    if (!count) return null;
    const main = images[index];
    const thumbs = (
        <div className="gallery-thumbs" ref={strip}>
            {images.map((img, i) => (
                <button type="button" key={img.file_path + i} className={`gallery-thumb ${i === index ? 'active' : ''}`}
                    aria-label={`Screenshot ${i + 1}`} aria-current={i === index} onClick={() => onChange(i)}>
                    <img src={img.file_path} alt="" />
                </button>
            ))}
        </div>
    );

    if (card) return (
        <div className="gallery card">
            <button type="button" className="gallery-main" onClick={() => onOpen(index)} aria-label="Open full size" {...(count > 1 ? swipe : {})}>
                <img src={main.file_path} alt={main.alt_text || ''} />
            </button>
            {count > 1 && (
                <div className="gallery-pad">
                    {thumbs}
                    <div className="gallery-bar">
                        <span className="gallery-count big">{pad(index + 1)} // {pad(count)}</span>
                        <span className="gallery-dots">
                            {images.map((_, i) => <span key={i} className={i === index ? 'on' : ''} />)}
                        </span>
                        <button type="button" className="gallery-flip" aria-label="Previous screenshot" onClick={() => go(-1)}>&lt;</button>
                        <button type="button" className="gallery-flip" aria-label="Next screenshot" onClick={() => go(1)}>&gt;</button>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="gallery">
            <button type="button" className="gallery-main" onClick={() => onOpen(index)} aria-label="Open full size" {...(count > 1 ? swipe : {})}>
                <img src={main.file_path} alt={main.alt_text || ''} />
            </button>
            {count > 1 && (
                <div className="gallery-bar">
                    <button type="button" className="gallery-arrow" aria-label="Previous screenshot" onClick={() => go(-1)}>&lt;</button>
                    {thumbs}
                    <button type="button" className="gallery-arrow" aria-label="Next screenshot" onClick={() => go(1)}>&gt;</button>
                    <span className="gallery-count">{pad(index + 1)} // {pad(count)}</span>
                </div>
            )}
        </div>
    );
}
export default Gallery;
