import { useContent } from '../context/ContentContext.jsx';

// Which season the site wears (Figma: Seasons, auto by date).
//   Auto: Dec–Feb winter · Mar–May spring · Jun–Aug summer · Sep–Nov fall
//   Admin > Site content > Season can turn auto off and pin one season (to test each theme).
//   ?season=fall on any link previews one in your browser only (until you close the tab).
export const SEASONS = ['winter', 'spring', 'summer', 'fall'];

export function pickSeason(mode, date = new Date()) {
    try {
        const ask = new URLSearchParams(window.location.search).get('season');
        if (SEASONS.includes(ask)) sessionStorage.setItem('kc.season', ask);
        const saved = sessionStorage.getItem('kc.season');
        if (SEASONS.includes(saved)) return saved;
    } catch { /* no storage: carry on */ }
    if (SEASONS.includes(mode)) return mode; // pinned in admin
    const m = date.getMonth(); // 0 = January
    if (m === 11 || m <= 1) return 'winter';
    if (m <= 4) return 'spring';
    if (m <= 7) return 'summer';
    return 'fall';
}

// const season = useSeason();  -> 'winter' | 'spring' | 'summer' | 'fall'
export default function useSeason() {
    const { content } = useContent();
    return pickSeason(content['season.mode']);
}

// path to a season's copy of a theme image: art(season, 'places/about.png')
export const art = (season, file) => `/theme/${season}/${file}`;
