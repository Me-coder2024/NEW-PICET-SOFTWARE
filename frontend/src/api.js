const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const ADMIN_TOKEN_KEY = 'picet_admin_token';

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

/* ==================== Admin API Helpers ==================== */

export function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

function saveAdminToken(token) {
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

function authHeaders(extra = {}) {
  const token = getAdminToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra };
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

export async function adminLogin(password) {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || 'Login failed.');
    err.status = res.status;
    throw err;
  }
  saveAdminToken(body.token);
  return body;
}

export async function fetchAdminRegistrations(filters = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.track) params.set('track', filters.track);
  if (filters.category) params.set('category', filters.category);
  if (filters.sort) params.set('sort', filters.sort);

  const qs = params.toString();
  const res = await fetch(`${API_BASE}/api/admin/registrations${qs ? `?${qs}` : ''}`, {
    headers: authHeaders(),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || 'Failed to load registrations.');
    err.status = res.status;
    throw err;
  }
  return body;
}

export async function deleteAdminRegistration(id) {
  const res = await fetch(`${API_BASE}/api/admin/registrations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || 'Failed to delete registration.');
    err.status = res.status;
    throw err;
  }
  return body;
}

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
