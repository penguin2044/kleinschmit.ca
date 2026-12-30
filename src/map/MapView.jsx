import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import useApi from '../hooks/useApi.js';
import MapPin from '../components/MapPin.jsx';
import IntroCard from '../components/IntroCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import Breadcrumb from '../components/Breadcrumb.jsx';
import AboutPanel from './panels/AboutPanel.jsx';
import SkillsPanel from './panels/SkillsPanel.jsx';
import ContactPanel from './panels/ContactPanel.jsx';
import ServicesPanel from './panels/ServicesPanel.jsx';
import StartPanel from './panels/StartPanel.jsx';
import ProjectsDeck from './panels/ProjectsDeck.jsx';
import ProjectPanel from './panels/ProjectPanel.jsx';
import ProjectDetail from '../pages/ProjectDetail.jsx';
import { getView, setView } from '../hooks/useView.js';
import { CITY, PLACES, NOT_FOUND, SHOW_SEARCH, placeForPath } from './places.js';
import { TraverseCard, NotFoundCard } from './panels/SmallCards.jsx';
import useSearch from './useSearch.js';
import useCamera from './useCamera.js';
import useSeason, { art } from '../hooks/useSeason.js';
import { E } from '../edit/Editable.jsx';
import { useEdit } from '../edit/EditContext.jsx';
import { post, put } from '../admin/api.js';
import './MapView.css';

const NAV = 64;        // nav bar height; the map starts under it
const ZOOM = 3;        // how far the camera flies in on a place
const PANEL_SPACE = 408; // panel width (Google Maps size), the landmark sits in the space right of it
const PANELS = { about: AboutPanel, skills: SkillsPanel, contact: ContactPanel, services: ServicesPanel, start: StartPanel };

// window size, kept up to date
function useViewport() {
    const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
    useEffect(() => {
        const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);
    return size;
}

// The map home and every place on it (/, /about, /skills, ...).
// Stays mounted while you move between them so the camera can fly.
function MapView() {
    const { pathname, search: query } = useLocation();
    const { content, pins, reload } = useContent();
    const { editing } = useEdit();
    const season = useSeason();
    const navigate = useNavigate();
    const { data: projects } = useApi('/api/projects');
    const { w, h } = useViewport();
    const [search, setSearch] = useState('');
    const [sheetUp, setSheetUp] = useState(false); // phones: panel slid up to full screen
    const [introTop, setIntroTop] = useState(h);    // phones: where the intro card starts
    const introRef = useRef(null);
    const results = useSearch(search);
    const [animate, setAnimate] = useState(false);
    // /projects/:slug = one project. Plain-view visitors get the plain page instead of the map.
    const slug = matchPath('/projects/:slug', pathname)?.params.slug;
    const plainProject = !!slug && getView() === 'plain';
    const active = slug ? placeForPath('/projects') : pathname === '/' ? null : placeForPath(pathname) || NOT_FOUND;
    const projectApi = useApi(slug && !plainProject ? `/api/projects/${slug}` : null);
    const project = projectApi.data?.slug === slug ? projectApi.data : null;

    // the page you landed on shows its panel straight away; later ones slide in
    const firstPath = useRef(pathname);
    const moved = useRef(false);
    if (pathname !== firstPath.current) moved.current = true;

    // map pages don't scroll or bounce (stops the white gap / shifted page on trackpads)
    useEffect(() => {
        if (plainProject) return;
        setView('map');
        document.documentElement.classList.add('map-mode');
        return () => document.documentElement.classList.remove('map-mode');
    }, [plainProject]);

    // "Search the site" (404 card) goes to /?search=1: put the cursor in the search bar once the map is back
    useEffect(() => {
        if (pathname !== '/' || !new URLSearchParams(query).has('search')) return;
        const id = setTimeout(() => document.querySelector('.map-search input')?.focus(), 1000);
        return () => clearTimeout(id);
    }, [pathname, query]);

    // phones: a new panel starts low again
    useEffect(() => { setSheetUp(false); }, [pathname]);

    // phones: the intro card covers the bottom of the map; pins' edge tags stay above it
    useLayoutEffect(() => {
        const el = introRef.current;
        if (el) setIntroTop(el.getBoundingClientRect().top);
    }, [w, h, content]);

    // phones (like Google Maps): pushing up on a panel slides it up to fill the screen;
    // pulling down when it's scrolled to the top slides it back down to show the map
    const touchY = useRef(0);
    const scroller = (e) => e.target.closest?.('.place-scroll, .panel, .deck');
    const sheet = {
        onScrollCapture: (e) => { if (w <= 700 && e.target.scrollTop > 4 && !sheetUp) setSheetUp(true); },
        onWheel: (e) => {
            if (w > 700) return;
            if (e.deltaY > 0 && !sheetUp) setSheetUp(true);
            if (e.deltaY < 0 && sheetUp && (scroller(e)?.scrollTop ?? 0) <= 0) setSheetUp(false);
        },
        onTouchStart: (e) => { touchY.current = e.touches[0].clientY; },
        onTouchMove: (e) => {
            if (w > 700) return;
            const dy = e.touches[0].clientY - touchY.current; // + = finger moving down
            if (dy < -12 && !sheetUp) setSheetUp(true);
            if (dy > 12 && sheetUp && (scroller(e)?.scrollTop ?? 0) <= 0) setSheetUp(false);
        },
    };

    // no fly-in on the first paint (so /about opens straight at the place)
    useEffect(() => { const id = requestAnimationFrame(() => setAnimate(true)); return () => cancelAnimationFrame(id); }, []);

    // pin spots: from the database if you've moved them, else the defaults
    const places = PLACES.map((p) => {
        const saved = pins?.find((pin) => pin.place_key === p.key);
        return saved ? { ...p, x: saved.x, y: saved.y } : p;
    });

    // city map size + spot. Pins are centred in the clear area between the search bar (top left),
    // the intro card (right) and the bottom, as far as the map can move without showing its edge.
    const mapH = h - NAV;
    const pinned = places.filter((p) => !p.hidden);
    const ys = pinned.map((p) => p.y * CITY.h);
    const xs = pinned.map((p) => p.x * CITY.w);
    const phone = w <= 700;
    const pad = phone ? { top: 48, bottom: 64, left: 24, right: 24 } : { top: 104, bottom: 64, left: 40, right: 440 };
    const bandH = mapH - pad.top - pad.bottom;
    const bandW = w - pad.left - pad.right;
    const cover = Math.max(w / CITY.w, mapH / CITY.h);
    // phones (Figma M-D01): map at full size around Skills/Contact; pins off to the side get edge hints
    // desktop: always fill the screen (no map edge or fade on the home page); pins are centred as
    // well as possible, and any that still end up off screen get an edge tag
    const scale = phone ? 1 : cover;
    const place1D = (lo, hi, min, max, start, band, size, view) => {
        const want = start + (band - (max - min) * scale) / 2 - min * scale;
        const nudged = Math.min(lo, Math.max(view - size * scale, want));
        return nudged; // never pull the map edge into view on the home page
    };
    const oy = phone ? NAV : place1D(NAV, 0, Math.min(...ys), Math.max(...ys), NAV + pad.top, bandH, CITY.h, h);
    const ox = phone ? w / 2 - 0.34 * CITY.w : place1D(0, 0, Math.min(...xs), Math.max(...xs), pad.left, bandW, CITY.w, w);
    const toScreen = (p) => ({ x: ox + p.x * CITY.w * scale, y: oy + p.y * CITY.h * scale });

    // camera: home = cover view; place = zoomed so the pin lands right of the panel
    let camera = { x: ox, y: oy, s: scale };
    const here = active && places.find((p) => p.key === active.key);
    if (here) {
        const s = scale * ZOOM;
        const left = w > 700 && (active.key !== 'projects' || slug) ? PANEL_SPACE : 0; // projects deck has no side panel
        // phones: the panel is a bottom sheet from 45% down, so aim at the strip of map above it
        const target = { x: left + (w - left) / 2, y: phone ? NAV + (h * 0.45 - NAV) / 2 : NAV + mapH / 2 };
        camera = { x: target.x - here.x * CITY.w * s, y: target.y - here.y * CITY.h * s, s };
        // keep the zoomed city covering the screen (pins near the map edge would show the blank outside);
        // Traverse Bay and the 404 are meant to fly off the edge, so they're left alone
        if (!here.hidden) {
            camera.x = Math.min(0, Math.max(w - CITY.w * s, camera.x));
            camera.y = Math.min(NAV, Math.max(h - CITY.h * s, camera.y));
        }
    }
    const cam = useCamera(camera, { animate, w, h, top: NAV, mapW: CITY.w, mapH: CITY.h });

    const count = projects?.length;
    const labelFor = (p) => (p.key === 'projects' && count ? `Projects · ${count} build${count === 1 ? '' : 's'}` : p.label);

    const links = [
        content['links.github'] && ['GitHub', content['links.github']],
        content['links.linkedin'] && ['LinkedIn', content['links.linkedin']],
        content['contact.email'] && ['Email', `mailto:${content['contact.email']}`],
    ].filter(Boolean);

    if (plainProject) return <ProjectDetail slug={slug} />;

    const number = slug && projects ? projects.findIndex((p) => p.slug === slug) + 1 : 0;
    const crumbs = slug
        ? [{ label: 'Winnipeg', to: '/' }, { label: active.place, to: '/projects' }, { label: project?.title || '…' }]
        : active?.key === 'notfound' ? [{ label: 'Winnipeg', to: '/' }, { label: 'Off the map' }]
        : active && [{ label: 'Winnipeg', to: '/' }, { label: active.place, to: active.path }, { label: active.label }];

    return (
        <div className={`map-view ${animate ? 'animate' : ''} ${active ? 'in-place' : 'at-home'}`}>
            {/* the city, moved and scaled by the camera */}
            <div className="map-city" style={{
                width: CITY.w, height: CITY.h, transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`,
                // fade only the map edges you can actually see (e.g. flying off the edge, or a short screen);
                // an edge that's off screen or tucked under the nav stays sharp
                '--fl': cam.x > 0.5 ? '80px' : '0px',
                '--fr': cam.x + CITY.w * cam.s < w - 0.5 ? '80px' : '0px',
                '--ft': cam.y > NAV + 0.5 ? '80px' : '0px',
                '--fb': cam.y + CITY.h * cam.s < h - 0.5 ? '80px' : '0px',
            }}>
                <img src={art(season, CITY.src)} alt="" draggable="false" />
            </div>

            {/* zoomed-in art for each place, faded in after the fly */}
            {PLACES.map((p) => (
                <img key={p.key} className={`map-place ${active?.key === p.key ? 'show' : ''}`} src={art(season, p.map)} alt="" draggable="false" />
            ))}

            {/* home: pins, intro card, search */}
            <div className="map-home" aria-hidden={!!active}>
                {pinned.map((p) => {
                    const { x, y } = toScreen(p);
                    return <MapPin key={p.key} label={labelFor(p)} to={p.path} x={x} y={y}
                        top={phone ? NAV + 72 : undefined} bottom={phone ? introTop : undefined} below={phone && p.key === 'skills'} />;
                })}
                {/* edit mode: drag the dashed circles to move pins (saved straight away) */}
                {editing && !active && pinned.map((p) => {
                    const { x, y } = toScreen(p);
                    return (
                        <span key={`drag-${p.key}`} className="edit-pin-handle" title={`Drag to move ${p.label}`} style={{ left: x, top: y }}
                            onPointerDown={(e) => {
                                const el = e.currentTarget;
                                el.setPointerCapture(e.pointerId);
                                const move = (ev) => { el.style.left = `${ev.clientX}px`; el.style.top = `${ev.clientY}px`; };
                                const start = { x: e.clientX, y: e.clientY };
                                const up = async (ev) => {
                                    el.removeEventListener('pointermove', move);
                                    el.removeEventListener('pointerup', up);
                                    // barely moved = a normal click: open the place
                                    if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 5) { navigate(p.path); return; }
                                    const nx = (ev.clientX - ox) / (CITY.w * scale);
                                    const ny = (ev.clientY - oy) / (CITY.h * scale);
                                    const saved = pins?.find((pin) => pin.place_key === p.key);
                                    if (saved) await put(`/pins/${saved.id}`, { x: nx, y: ny });
                                    else await post('/pins', { place_key: p.key, x: nx, y: ny });
                                    reload();
                                };
                                el.addEventListener('pointermove', move);
                                el.addEventListener('pointerup', up);
                            }} />
                    );
                })}
                {SHOW_SEARCH && (
                <div className="map-search">
                        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} results={results} />
                    </div>
                )}
                <div className="map-intro" ref={introRef}>
                    <IntroCard
                        name={<E k="site.name" />}
                        tagline={<E k="site.tagline" />}
                        open={content['availability.open'] === 'true'}
                        statusText={content['availability.open'] === 'true' ? content['availability.open_text'] : content['availability.closed_text']}
                        hint={<E k="intro.hint" fallback="Click a pin on the map to explore my work." />}
                        links={links}
                    />
                </div>
            </div>

            {/* place: panel slides in from the left + breadcrumb */}
            {active && (
                <>
                    {/* pins drawn on the zoomed place art (Traverse Bay, 404) */}
                    {active.pins?.map((pin) => {
                        const ps = Math.max(w / CITY.w, mapH / CITY.h);
                        return <MapPin key={pin.label} label={pin.label} to={pathname} x={(w - CITY.w * ps) / 2 + pin.x * CITY.w * ps} y={NAV + pin.y * CITY.h * ps} />;
                    })}
                    {active.key === 'traverse' || active.key === 'notfound' ? (
                        <div className={`map-card ${sheetUp ? 'up' : ''} ${moved.current ? '' : 'landed'}`} key={active.key} {...sheet}>
                            {active.key === 'traverse' ? <TraverseCard /> : <NotFoundCard />}
                        </div>
                    ) : slug ? (
                        <div className={`map-panel wide ${sheetUp ? 'up' : ''} ${moved.current ? '' : 'landed'}`} key={`project-${slug}`} {...sheet}>
                            <ProjectPanel project={project} number={number} missing={!!projectApi.error} />
                        </div>
                    ) : active.key === 'projects' ? (
                        <div className={`map-deck ${sheetUp ? 'up' : ''} ${moved.current ? '' : 'landed'}`} {...sheet}><ProjectsDeck /></div>
                    ) : (
                        <div className={`map-panel ${active.key === 'start' ? 'wide' : ''} ${sheetUp ? 'up' : ''} ${moved.current ? '' : 'landed'}`} key={active.key} {...sheet}>
                            {(() => { const P = PANELS[active.key]; return <P />; })()}
                        </div>
                    )}
                    <div className={`map-crumb ${sheetUp ? 'hidden-up' : ''} ${moved.current ? '' : 'landed'}`} key={`crumb-${slug || active.key}`}>
                        <Breadcrumb items={crumbs} />
                    </div>
                </>
            )}
        </div>
    );
}
export default MapView;
