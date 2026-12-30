import { createContext, useCallback, useContext, useEffect, useState } from 'react';

// Loads /api/content ONCE when the site opens and shares it with every page.
// Use it in any component:  const { content, lists } = useContent();
//   content['site.name']   -> "Jesse Kleinschmit"
//   lists.services         -> [{ title, description, seeIn }, ...]
const ContentContext = createContext(null);

export function ContentProvider({ children }) {
    const [state, setState] = useState({ content: {}, lists: {}, pins: [], loading: true, error: null });

    // reload() fetches it again (edit mode calls it after Publish)
    const reload = useCallback(() => {
        return fetch('/api/content')
            .then((res) => {
                if (!res.ok) throw new Error(`API error ${res.status}`);
                return res.json();
            })
            .then((data) => setState({ ...data, loading: false, error: null }))
            .catch((error) => setState((s) => ({ ...s, loading: false, error })));
    }, []);

    useEffect(() => { reload(); }, [reload]);

    return <ContentContext.Provider value={{ ...state, reload }}>{children}</ContentContext.Provider>;
}

export function useContent() {
    const ctx = useContext(ContentContext);
    if (!ctx) throw new Error('useContent must be used inside <ContentProvider>');
    return ctx;
}
