const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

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
