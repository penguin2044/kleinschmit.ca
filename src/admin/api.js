// Small fetch wrapper for the admin. Sends/reads JSON and turns API errors into thrown Errors
// with the server's message, so pages can just show err.message.
export async function api(path, { method = 'GET', body, form } = {}) {
    const options = { method, headers: {} };
    if (form) {
        options.body = form; // FormData (file uploads) sets its own headers
    } else if (body !== undefined) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }
    const res = await fetch(`/api/admin${path}`, options);
    let data = null;
    try { data = await res.json(); } catch { /* empty reply */ }
    if (!res.ok) {
        const err = new Error(data?.error || `Something went wrong (${res.status})`);
        err.status = res.status;
        throw err;
    }
    return data;
}

export const get = (path) => api(path);
export const post = (path, body) => api(path, { method: 'POST', body });
export const put = (path, body) => api(path, { method: 'PUT', body });
export const del = (path) => api(path, { method: 'DELETE' });
