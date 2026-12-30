// Remembers whether the visitor is using the map or the plain view,
// so a project page opens in the same look they came from.
const KEY = 'kc.view';

export function getView() {
    try { return localStorage.getItem(KEY) || 'map'; } catch { return 'map'; }
}
export function setView(view) {
    try { localStorage.setItem(KEY, view); } catch { /* private mode etc: just don't remember */ }
}
