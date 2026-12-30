// Which season the site wears, picked by today's date (Figma: Seasons, auto by date).
//   Dec–Feb winter · Mar–May spring · Jun–Aug summer · Sep–Nov fall
// Preview another one with ?season=fall on any page (it's remembered until you close the tab).
export const SEASONS = ['winter', 'spring', 'summer', 'fall'];

export function getSeason(date = new Date()) {
    try {
        const ask = new URLSearchParams(window.location.search).get('season');
        if (SEASONS.includes(ask)) sessionStorage.setItem('kc.season', ask);
        const saved = sessionStorage.getItem('kc.season');
        if (SEASONS.includes(saved)) return saved;
    } catch { /* no storage: just use the date */ }
    const m = date.getMonth(); // 0 = January
    if (m === 11 || m <= 1) return 'winter';
    if (m <= 4) return 'spring';
    if (m <= 7) return 'summer';
    return 'fall';
}

// path to this season's copy of a theme image: art('places/about.png')
export const art = (file) => `/theme/${getSeason()}/${file}`;
