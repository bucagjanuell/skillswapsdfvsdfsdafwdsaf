export const session = {
  get token() { return localStorage.getItem('skillswap_token'); },
  save(token) { localStorage.setItem('skillswap_token', token); },
  clear() { localStorage.removeItem('skillswap_token'); },
};

export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(session.token && { Authorization: `Bearer ${session.token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Cannot reach the server. Is the backend running?');
    error.status = response.status;
    throw error;
  }
  return data;
}