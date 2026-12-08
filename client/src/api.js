export const API = import.meta.env.MODE === 'legacy'
    ? '/api'
    : (import.meta.env.VITE_API_BASE_URL || '/api/v1');

let csrfPromise;
async function csrfToken() {
    const existing = document.cookie.split('; ').find(x => x.startsWith('XSRF-TOKEN='))?.split('=').slice(1).join('=');
    if (existing) return decodeURIComponent(existing);
    csrfPromise ??= fetch(`${API}/auth/csrf`, { credentials: 'include' })
        .then(async response => {
            if (!response.ok) throw new Error('Could not start a secure request.');
            const data = await response.json();
            return data.token;
        }).finally(() => { csrfPromise = undefined; });
    return csrfPromise;
}

export async function request(path, init = {}) {
    const method = (init.method || 'GET').toUpperCase();
    const headers = { 'Content-Type': 'application/json', ...init.headers };
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && API.includes('/api/v1')) {
        headers['X-XSRF-TOKEN'] = await csrfToken();
    }
    const response = await fetch(`${API}${path}`, { ...init, method, credentials: 'include', headers });
    const body = await response.json().catch(() => ({}));
    if (!response.ok)
        throw new Error(body.error || 'The request could not be completed.');
    return body;
}
