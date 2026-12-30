import { useEffect, useRef, useState } from 'react';

const DURATION = 900; // ms, same feel as before

// Flies the map camera from where it is to `target` ({ x, y, s } = translate + scale).
// Zooms around the point at the middle of the view (scale changes evenly, the middle point
// slides across), and keeps the map covering the screen the whole way, so the blank area
// outside the map never peeks in. An end point that itself shows the edge (the 404 flight
// off the map) still gets there: that much edge is allowed, faded in along the way.
export default function useCamera(target, { animate, w, h, top, mapW, mapH }) {
    const [cam, setCam] = useState(target);
    const now = useRef(target);
    const size = useRef(`${w}x${h}`);

    useEffect(() => {
        const from = now.current;
        const resized = size.current !== `${w}x${h}`;
        size.current = `${w}x${h}`;
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        // first paint, a window resize, or reduced motion: just jump there
        if (!animate || resized || reduce || (from.x === target.x && from.y === target.y && from.s === target.s)) {
            now.current = target;
            setCam(target);
            return;
        }

        const cx = w / 2, cy = top + (h - top) / 2;               // middle of the view
        const focus = (c) => ({ x: (cx - c.x) / c.s, y: (cy - c.y) / c.s }); // map point in the middle
        const edge = (c) => ({                                      // how much map edge an end shows
            l: Math.max(0, c.x), r: Math.max(0, w - (c.x + mapW * c.s)),
            t: Math.max(0, c.y - top), b: Math.max(0, h - (c.y + mapH * c.s)),
        });
        const fa = focus(from), fb = focus(target), ea = edge(from), eb = edge(target);
        const lerp = (a, b, t) => a + (b - a) * t;
        const keep = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));

        const start = performance.now();
        let id;
        const step = (t0) => {
            const t = Math.min(1, (t0 - start) / DURATION);
            const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease in-out
            const s = from.s * Math.pow(target.s / from.s, e);
            let x = cx - lerp(fa.x, fb.x, e) * s;
            let y = cy - lerp(fa.y, fb.y, e) * s;
            x = keep(x, w - mapW * s - lerp(ea.r, eb.r, e), lerp(ea.l, eb.l, e));
            y = keep(y, h - mapH * s - lerp(ea.b, eb.b, e), top + lerp(ea.t, eb.t, e));
            const c = t === 1 ? target : { x, y, s };
            now.current = c;
            setCam(c);
            if (t < 1) id = requestAnimationFrame(step);
        };
        id = requestAnimationFrame(step);
        return () => cancelAnimationFrame(id);
    }, [target.x, target.y, target.s, animate, w, h]); // eslint-disable-line react-hooks/exhaustive-deps

    return cam;
}
