const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const PORTAL_STORAGE_KEYS = {
  Admin: { token: 'picet_admin_token', user: 'picet_admin_user' },
  Staff: { token: 'picet_staff_token', user: 'picet_staff_user' },
  Evaluator: { token: 'picet_evaluator_token', user: 'picet_evaluator_user' },
};

let activePortalScope = 'Admin';

function keysForScope(scope) {
  return PORTAL_STORAGE_KEYS[scope] || PORTAL_STORAGE_KEYS[activePortalScope] || PORTAL_STORAGE_KEYS.Admin;
}

export function setPortalScope(scope) {
  if (PORTAL_STORAGE_KEYS[scope]) activePortalScope = scope;
}

/** Check whether a Paper ID / Transaction ID is still free. Returns {} on network errors. */
export async function checkAvailability(params) {
  try {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/api/registrations/availability?${qs}`);
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

/**
 * POST the registration as multipart/form-data. Uses XHR for upload progress.
 * Resolves with { status, body }.
 */
export function submitRegistration(formData, onProgress) {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}/api/registrations`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let body = {};
      try {
        body = JSON.parse(xhr.responseText || '{}');
      } catch {
        body = { message: 'Unexpected response from server.' };
      }
      resolve({ status: xhr.status, body });
    };
    xhr.onerror = () =>
      resolve({ status: 0, body: { message: 'Could not reach the server. Check your connection and try again.' } });
    xhr.send(formData);
  });
}

/* ==================== Portal Auth & Storage Helpers ==================== */

export function getAdminToken(scope) {
  try {
    return sessionStorage.getItem(keysForScope(scope).token) || '';
  } catch {
    return '';
  }
}

export function getAdminUser(scope) {
  try {
    const raw = sessionStorage.getItem(keysForScope(scope).user);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAdminToken(scope) {
  try {
    const keys = keysForScope(scope);
    sessionStorage.removeItem(keys.token);
    sessionStorage.removeItem(keys.user);
  } catch {
    // ignore storage errors
  }
}

function saveAdminSession(token, user, scope) {
  try {
    const keys = keysForScope(scope);
    sessionStorage.setItem(keys.token, token);
    sessionStorage.setItem(keys.user, JSON.stringify(user || { role: scope || activePortalScope, name: scope || activePortalScope }));
  } catch {
    // ignore storage errors
  }
}

function authHeaders(extra = {}) {
  const token = getAdminToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra };
}

const TRANSIENT_STATUSES = new Set([502, 503, 504]);

function isTransientResponse(res, hasJsonMessage) {
  if (TRANSIENT_STATUSES.has(res.status)) return true;
  // Vite dev proxy emits an empty 500 response when the backend is restarting or briefly unreachable
  return res.status === 500 && !hasJsonMessage;
}

function buildErrorMessage(res, body, path, fallback) {
  if (body && body.message) return body.message;
  if (res.status === 0 || isTransientResponse(res, false)) {
    return `Server temporarily unreachable (HTTP ${res.status || 'network'} on ${path}). Check that the backend is running and try again.`;
  }
  return `${fallback} (HTTP ${res.status} on ${path})`;
}

async function fetchWithOneRetry(url, options, allowRetry) {
  const attempt = async () => {
    const res = await fetch(url, options);
    const body = await res.json().catch(() => null);
    return { res, body: body && typeof body === 'object' ? body : {} };
  };

  let lastErr = null;
  for (let i = 0; i <= (allowRetry ? 1 : 0); i += 1) {
    try {
      const result = await attempt();
      const hasMsg = Boolean(result.body && result.body.message);
      if (allowRetry && i === 0 && !result.res.ok && isTransientResponse(result.res, hasMsg)) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      return result;
    } catch (err) {
      lastErr = err;
      if (allowRetry && i === 0) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
    }
  }
  const err = new Error('Could not reach the server. Check that the backend is running and try again.');
  err.status = 0;
  err.cause = lastErr;
  throw err;
}

async function apiJson(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const canRetry = method === 'GET' || method === 'HEAD';
  const { res, body } = await fetchWithOneRetry(
    `${API_BASE}${path}`,
    {
      ...options,
      cache: options.cache || 'no-store',
      headers: authHeaders(
        options.body ? { 'Content-Type': 'application/json', ...(options.headers || {}) } : options.headers || {}
      ),
    },
    canRetry
  );
  if (!res.ok) {
    const err = new Error(buildErrorMessage(res, body, path, 'Request failed'));
    err.status = res.status;
    throw err;
  }
  return body;
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseFilename(disposition, fallback) {
  if (!disposition) return fallback;
  const utfMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch) {
    try {
      return decodeURIComponent(utfMatch[1]);
    } catch {
      return fallback;
    }
  }
  const match = disposition.match(/filename="([^"]+)"/i) || disposition.match(/filename=([^;]+)/i);
  return match ? match[1].trim() : fallback;
}

/**
 * Login as master Admin ({ password }) or as a PortalUser account ({ email, password }).
 */
export async function adminLogin(payload, expectedRole) {
  const baseBody = typeof payload === 'string' ? { password: payload } : { ...payload };
  const roleScope = PORTAL_STORAGE_KEYS[expectedRole] ? expectedRole : '';
  if (roleScope) baseBody.expectedRole = roleScope;

  const { res, body: data } = await fetchWithOneRetry(
    `${API_BASE}/api/admin/login`,
    {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(baseBody),
    },
    true
  );
  if (!res.ok) {
    const err = new Error(buildErrorMessage(res, data, '/api/admin/login', 'Login failed'));
    err.status = res.status;
    throw err;
  }
  saveAdminSession(data.token, data.user, roleScope || data.user?.role || activePortalScope);
  return data;
}

export async function fetchPortalMe() {
  return apiJson('/api/admin/me');
}

/* ==================== Registrations ==================== */

export async function fetchAdminRegistrations(filters = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.track) params.set('track', filters.track);
  if (filters.category) params.set('category', filters.category);
  if (filters.sort) params.set('sort', filters.sort);

  const qs = params.toString();
  return apiJson(`/api/admin/registrations${qs ? `?${qs}` : ''}`);
}

export async function deleteAdminRegistration(id) {
  return apiJson(`/api/admin/registrations/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function updateAdminRemark(id, adminRemarks) {
  return apiJson(`/api/admin/registrations/${encodeURIComponent(id)}/remark`, {
    method: 'PATCH',
    body: JSON.stringify({ adminRemarks }),
  });
}

/* ==================== Manage Portal Users (Admin) ==================== */

export async function fetchPortalUsers() {
  return apiJson('/api/admin/users');
}

export async function fetchEvaluators() {
  return apiJson('/api/admin/evaluators');
}

export async function createPortalUser(payload) {
  return apiJson('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updatePortalUser(id, payload) {
  return apiJson(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deletePortalUser(id) {
  return apiJson(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/* ==================== Evaluator Assignment & Scoring ==================== */

export async function assignEvaluatorToPaper(id, evaluatorId) {
  return apiJson(`/api/admin/registrations/${encodeURIComponent(id)}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ evaluatorId: evaluatorId || '' }),
  });
}

export async function submitPaperEvaluation(id, payload) {
  return apiJson(`/api/admin/registrations/${encodeURIComponent(id)}/evaluate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/* ==================== Attendance & Staff Operations ==================== */

export async function updateAttendanceMode(id, attendanceMode) {
  return apiJson(`/api/admin/registrations/${encodeURIComponent(id)}/attendance-mode`, {
    method: 'PATCH',
    body: JSON.stringify({ attendanceMode }),
  });
}

export async function recordPaperAttendance(id, payload) {
  return apiJson(`/api/admin/registrations/${encodeURIComponent(id)}/attendance`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/* ==================== Exports & File Downloads ==================== */

export async function downloadAdminExport(format, filters = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.track) params.set('track', filters.track);
  if (filters.category) params.set('category', filters.category);
  if (filters.sort) params.set('sort', filters.sort);

  const qs = params.toString();
  const res = await fetch(`${API_BASE}/api/admin/export/${format}${qs ? `?${qs}` : ''}`, {
    headers: authHeaders(),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.message || `Export failed (${format.toUpperCase()}).`);
    err.status = res.status;
    throw err;
  }
  const fallbackNames = {
    pdf: 'PiCET-2027-Abstract-Book.pdf',
    docx: 'PiCET-2027-Abstract-Book.docx',
    csv: 'PiCET-2027-Registrations.csv',
  };
  const filename = parseFilename(
    res.headers.get('Content-Disposition'),
    fallbackNames[format] || `export.${format}`
  );
  const blob = await res.blob();
  triggerBlobDownload(blob, filename);
}

export async function downloadAdminFile(registrationId, fileType, fallbackName) {
  const res = await fetch(
    `${API_BASE}/api/admin/registrations/${encodeURIComponent(registrationId)}/files/${encodeURIComponent(fileType)}`,
    { headers: authHeaders() }
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.message || 'Failed to download file.');
    err.status = res.status;
    throw err;
  }
  const filename = parseFilename(res.headers.get('Content-Disposition'), fallbackName || fileType);
  const blob = await res.blob();
  triggerBlobDownload(blob, filename);
}
