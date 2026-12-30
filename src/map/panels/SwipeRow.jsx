import { useRef, useState } from 'react';

// Cards in a row you can swipe/scroll sideways, with "01 // 06", dots and < > arrows (Figma 14).
export default function SwipeRow({ items, renderItem }) {
    const track = useRef(null);
    const [index, setIndex] = useState(0);
    const pad = (n) => String(n).padStart(2, '0');

    // which card is at the left edge
    function onScroll() {
        const el = track.current;
        const card = el.firstElementChild;
        if (!card) return;
        const step = card.offsetWidth + 12;
        setIndex(Math.min(items.length - 1, Math.round(el.scrollLeft / step)));
    }
    function go(i) {
        const card = track.current.children[i];
        if (card) track.current.scrollTo({ left: card.offsetLeft - track.current.offsetLeft, behavior: 'smooth' });
    }

    return (
        <div className="swipe">
            <div className="swipe-track" ref={track} onScroll={onScroll}>
                {items.map((item, i) => <div className="swipe-item" key={i}>{renderItem(item, i)}</div>)}
            </div>
            {items.length > 1 && (
                <div className="swipe-bar">
                    <span>{pad(index + 1)} // {pad(items.length)}</span>
                    <span className="swipe-dots">
                        {items.map((_, i) => (
                            <button key={i} type="button" aria-label={`Card ${i + 1}`} className={i === index ? 'on' : ''} onClick={() => go(i)} />
                        ))}
                    </span>
                    <button type="button" className="swipe-arrow" aria-label="Previous" onClick={() => go((index - 1 + items.length) % items.length)}>&lt;</button>
                    <button type="button" className="swipe-arrow" aria-label="Next" onClick={() => go((index + 1) % items.length)}>&gt;</button>
                </div>
            )}
        </div>
    );
}
