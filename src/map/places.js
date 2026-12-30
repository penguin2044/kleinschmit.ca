// Every place on the Winnipeg map (Figma: 01 Home + the panel frames).
//   x, y  = default pin spot as a fraction of the city map (0–1). The pins table can override them.
//   place = middle part of the breadcrumb, map = zoomed-in art for that place
// Map search bar (Figma 12) is hidden for now — flip to true to bring it back
export const SHOW_SEARCH = false;

// map / src are file names inside public/theme/<season>/ (MapView adds the season)
export const CITY = { src: 'city-map.png', w: 1440, h: 836 };

export const PLACES = [
    { key: 'projects', path: '/projects',        label: 'Projects',        place: 'Manitoba Museum',     x: 0.3174, y: 0.0993, map: 'places/projects.png' },
    { key: 'skills',   path: '/skills',          label: 'Skills',          place: 'RRC Polytech',        x: 0.2424, y: 0.1256, map: 'places/skills.png' },
    { key: 'contact',  path: '/contact',         label: 'Contact',         place: 'Portage & Main',      x: 0.2778, y: 0.3038, map: 'places/contact.png' },
    { key: 'about',    path: '/about',           label: 'About',           place: 'St. Boniface',        x: 0.6146, y: 0.4414, map: 'places/about.png' },
    { key: 'start',    path: '/start-a-project', label: 'Start a project', place: 'The Forks',           x: 0.4000, y: 0.6196, map: 'places/start.png' },
    { key: 'services', path: '/services',        label: 'Services',        place: 'Legislative Building', x: 0.1438, y: 0.7691, map: 'places/services.png' },
    // not pinned on the city: the camera flies off the map edge to reach them
    { key: 'traverse', path: '/traverse-bay',   label: 'Birchwood',      place: 'Traverse Bay', x: 0.97, y: 0.02, hintX: 0.62, hintY: -2, /* top-edge hint */ map: 'places/traverse.png', hidden: true,
      pins: [{ label: 'Le Gouter', x: 0.399, y: 0.258 }, { label: 'Birchwood Motor Hotel', x: 0.341, y: 0.516 }] },
    { key: 'notfound', path: null,              label: 'Off the map',     place: null,           x: 1.0,  y: 0.5,  map: 'places/offmap.png', hidden: true,
      pins: [{ label: 'You are here?', x: 0.8306, y: 0.469 }] },
];

export const NOT_FOUND = PLACES.find((p) => p.key === 'notfound');
export const placeForPath = (pathname) => PLACES.find((p) => p.path === pathname) || null;
