import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAdmin } from '../admin/AdminContext.jsx';
import { useContent } from '../context/ContentContext.jsx';
import { get, post, put } from '../admin/api.js';

// Edit mode on the live site (Figma 09). On whenever you're logged in.
// Changes are saved as drafts right away, and only go live when you press Publish.
//   const { editing, drafts, saveText, publish, discard } = useEdit();
const EditContext = createContext({ editing: false, drafts: {} });

export function EditProvider({ children }) {
    const { me } = useAdmin();
    const { reload } = useContent();
    const [drafts, setDrafts] = useState({}); // { 'about.text': 'new words', ... }
    const editing = !!me.loggedIn;

    const loadDrafts = useCallback(async () => {
        const data = await get('/content');
        setDrafts(Object.fromEntries(data.drafts.filter((d) => d.kind === 'content').map((d) => [d.key, d.data])));
    }, []);

    useEffect(() => {
        if (editing) loadDrafts().catch(() => {});
        else setDrafts({});
    }, [editing, loadDrafts]);

    async function saveText(key, value) {
        setDrafts((d) => ({ ...d, [key]: value }));
        await put(`/drafts/content/${encodeURIComponent(key)}`, { value });
    }
    async function publish() {
        await post('/publish');
        setDrafts({});
        await reload();
    }
    async function discard() {
        await post('/discard');
        setDrafts({});
    }

    return (
        <EditContext.Provider value={{ editing, drafts, dirty: Object.keys(drafts).length > 0, saveText, publish, discard }}>
            {children}
        </EditContext.Provider>
    );
}

export const useEdit = () => useContext(EditContext);
