import { useRef } from 'react';

// Swipe left/right on touch screens.
//   const swipe = useSwipe(() => next(), () => prev());   <div {...swipe}>
export default function useSwipe(onLeft, onRight, min = 40) {
    const start = useRef(null);
    return {
        onTouchStart: (e) => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; },
        onTouchEnd: (e) => {
            if (!start.current) return;
            const dx = e.changedTouches[0].clientX - start.current.x;
            const dy = e.changedTouches[0].clientY - start.current.y;
            start.current = null;
            if (Math.abs(dx) < min || Math.abs(dx) < Math.abs(dy)) return; // a tap or a scroll, not a swipe
            if (dx < 0) onLeft(); else onRight();
        },
    };
}
