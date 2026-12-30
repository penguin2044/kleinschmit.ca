import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { get, post } from './api.js';

// Knows whether you're logged in, your email and the unread message count.
//   const { me, refresh, logout } = useAdmin();
const AdminContext = createContext(null);

export function AdminProvider({ children }) {
    const [me, setMe] = useState({ loading: true, loggedIn: false, unread: 0 });

    const refresh = useCallback(async () => {
        try {
            const data = await get('/me');
            setMe({ loading: false, ...data });
        } catch {
            setMe({ loading: false, loggedIn: false, unread: 0 });
        }
    }, []);

    const logout = useCallback(async () => {
        await post('/logout').catch(() => {});
        setMe({ loading: false, loggedIn: false, unread: 0 });
    }, []);

    useEffect(() => { refresh(); }, [refresh]);

    return <AdminContext.Provider value={{ me, refresh, logout }}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
    const ctx = useContext(AdminContext);
    if (!ctx) throw new Error('useAdmin must be used inside <AdminProvider>');
    return ctx;
}
