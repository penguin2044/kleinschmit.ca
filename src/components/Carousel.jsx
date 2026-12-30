import { useState } from 'react';
import './Carousel.css';
import useSwipe from '../hooks/useSwipe.js';

// Shows `perView` items at a time. Loops: items that leave on the left come back on the right.
// renderItem = (item) => <StepCard ... />
function Carousel({ title, items = [], perView = 4, renderItem }) {
    const [start, setStart] = useState(0);
    const total = items.length;
    // phones only have room for one card at a time
    const fits = typeof window !== 'undefined' && window.innerWidth < 700 ? 1 : perView;
    const count = Math.min(fits, total);
    const visible = Array.from({ length: count }, (_, i) => items[(start + i) % total]);
    const pad = (n) => String(n).padStart(2, '0');
    const next = () => setStart((start + 1) % total);
    const prev = () => setStart((start - 1 + total) % total);
    const swipe = useSwipe(next, prev); // phones: swipe the cards too

    return (
        <section className="carousel">
            <div className="carousel-header">
                {title && <h2>{title}</h2>}
                {total > count && (
                    <div className="carousel-nav">
                        <button type="button" aria-label="Previous" onClick={prev}>&lt;</button>
                        <span>{pad(start + 1)} // {pad(total)}</span>
                        <button type="button" aria-label="Next" onClick={next}>&gt;</button>
                    </div>
                )}
            </div>
            <div className="carousel-track" {...(total > count ? swipe : {})} style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>
                {visible.map((item, i) => <div key={(start + i) % total}>{renderItem(item)}</div>)}
            </div>
        </section>
    );
}
export default Carousel;
