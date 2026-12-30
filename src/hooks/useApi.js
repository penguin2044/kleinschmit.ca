import { useEffect, useState } from 'react';

// Fetches one API route for a page.
//   const { data: projects, loading, error } = useApi('/api/projects');
// Pass null to skip fetching (e.g. while waiting for a slug).
export default function useApi(path) {
    const [state, setState] = useState({ data: null, loading: !!path, error: null });

    useEffect(() => {
        if (!path) return;
        let cancelled = false; // ignore old answers if the path changes quickly
        setState((s) => ({ ...s, loading: true, error: null }));
        fetch(path)
            .then((res) => {
                if (!res.ok) throw new Error(`API error ${res.status}`);
                return res.json();
            })
            .then((data) => { if (!cancelled) setState({ data, loading: false, error: null }); })
            .catch((error) => { if (!cancelled) setState({ data: null, loading: false, error }); });
        return () => { cancelled = true; };
    }, [path]);

    return state;
}
