import { loadState, saveState } from './data.js';
import { renderAdminPage, renderStaffPage } from './pages/adminAndStaff.js';
import { renderEvaluatorPage, renderUserPage } from './pages/evaluatorAndUser.js';
import { renderAuthPage, renderAuthorRegisterPage, renderConferenceHome } from './pages/homeAndAuth.js';
import { renderDashboardShell } from './pages/shell.js';

const DEFAULT_PAGE_BY_ROLE = {
  Admin: 'home',
  Staff: 'home',
  Evaluator: 'home',
  User: 'author-details'
};

const appState = {
  view: 'home', // 'home' | 'auth' | 'register' | 'dashboard'
  selectedRole: 'Admin',
  currentUser: null, // { id, role, name, email }
  activePage: 'home',
  sidebarOpen: false,
  filters: {
    globalQuery: '',
    track: '',
    roleFilter: ''
  },
  data: loadState()
};

const appRoot = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');

function showToast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function closeModal() {
  modalRoot.innerHTML = '';
}

function openModal(title, bodyHtml) {
  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="btn btn-secondary btn-sm" data-action="close-modal">&times;</button>
        </div>
        ${bodyHtml}
      </div>
    </div>
  `;
}

function nowStamp() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function loginAs(role, name, email) {
  const matched = appState.data.users.find(
    u => u.role === role && (u.email === email || u.name === name)
  ) || appState.data.users.find(u => u.role === role);

  appState.currentUser = {
    id: matched?.id || 'USR-000',
    role,
    name: matched?.name || name || role,
    email: matched?.email || email || `${role.toLowerCase()}@picet.org`
  };
  appState.activePage = DEFAULT_PAGE_BY_ROLE[role] || 'home';
  appState.view = 'dashboard';
  appState.filters = { globalQuery: '', track: '', roleFilter: '' };
  render();
  showToast(`Signed in to ${role} Dashboard`);
}

function render() {
  if (appState.view === 'home') {
    appRoot.innerHTML = renderConferenceHome();
    return;
  }

  if (appState.view === 'auth') {
    appRoot.innerHTML = renderAuthPage({ selectedRole: appState.selectedRole });
    return;
  }

  if (appState.view === 'register') {
    appRoot.innerHTML = renderAuthorRegisterPage();
    return;
  }

  const role = appState.currentUser?.role || 'Admin';
  let bodyHtml = '';
  if (role === 'Admin') bodyHtml = renderAdminPage(appState.activePage, appState.data, appState.filters);
  else if (role === 'Staff') bodyHtml = renderStaffPage(appState.activePage, appState.data, appState.filters);
  else if (role === 'Evaluator') bodyHtml = renderEvaluatorPage(appState.activePage, appState.data, appState.filters, appState.currentUser);
  else bodyHtml = renderUserPage(appState.activePage, appState.data, appState.filters, appState.currentUser);

  appRoot.innerHTML = renderDashboardShell({
    role,
    activePage: appState.activePage,
    searchQuery: appState.filters.globalQuery,
    userName: appState.currentUser?.name || role,
    sidebarOpen: appState.sidebarOpen,
    bodyHtml
  });
}

// Click delegation
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;

  const action = target.dataset.action;

  if (action === 'go-home') {
    appState.view = 'home';
    appState.sidebarOpen = false;
    render();
    return;
  }

  if (action === 'go-login') {
    appState.view = 'auth';
    if (target.dataset.role) appState.selectedRole = target.dataset.role;
    render();
    return;
  }

  if (action === 'go-register') {
    e.preventDefault();
    appState.view = 'register';
    render();
    return;
  }

  if (action === 'quick-login') {
    const role = target.dataset.role;
    loginAs(role);
    return;
  }

  if (action === 'forgot-password') {
    e.preventDefault();
    showToast('Password reset link sent to your registered email.');
    return;
  }

  if (action === 'nav-page') {
    appState.activePage = target.dataset.page;
    appState.sidebarOpen = false;
    render();
    return;
  }

  if (action === 'toggle-sidebar') {
    appState.sidebarOpen = !appState.sidebarOpen;
    render();
    return;
  }

  if (action === 'logout') {
    appState.currentUser = null;
    appState.view = 'auth';
    appState.sidebarOpen = false;
    render();
    showToast('Logged out successfully.');
    return;
  }

  if (action === 'close-modal' || (action === 'close-modal-backdrop' && e.target === target)) {
    closeModal();
    return;
  }

  if (action === 'remove-user') {
    const id = target.dataset.id;
    const u = appState.data.users.find(x => x.id === id);
    if (u) {
      appState.data.users = appState.data.users.filter(x => x.id !== id);
      appState.data.attendance = appState.data.attendance.filter(a => a.participantId !== id);
      saveState(appState.data);
      render();
      showToast(`Removed ${u.name} (${u.role})`);
    }
    return;
  }

  if (action === 'open-add-user') {
    openModal('Add Account (D1 — Users)', `
      <form id="add-user-form">
        <div class="form-grid-2">
          <div class="form-group">
            <label>Full Name *</label>
            <input class="input" type="text" name="name" required />
          </div>
          <div class="form-group">
            <label>Email *</label>
            <input class="input" type="email" name="email" required />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label>Contact *</label>
            <input class="input" type="text" name="contact" required />
          </div>
          <div class="form-group">
            <label>Role *</label>
            <select class="input" name="role">
              <option value="User">User / Author</option>
              <option value="Evaluator">Evaluator</option>
              <option value="Staff">Staff</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label>Affiliation *</label>
            <input class="input" type="text" name="affiliation" required />
          </div>
          <div class="form-group">
            <label>Attendance Mode *</label>
            <select class="input" name="attendanceMode">
              <option value="Offline">Offline</option>
              <option value="Online">Online</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Create Account</button>
      </form>
    `);
    return;
  }

  if (action === 'edit-admin-remark') {
    const abs = appState.data.abstracts.find(a => a.id === target.dataset.id);
    if (abs) {
      openModal(`Admin Remark — ${abs.id}`, `
        <form id="admin-remark-form" data-id="${abs.id}">
          <div class="form-group">
            <label>Abstract Title</label>
            <div style="font-weight:600; color:var(--slate-800); margin-bottom:8px;">${abs.title}</div>
          </div>
          <div class="form-group">
            <label>Admin Remarks *</label>
            <textarea class="input" name="adminRemarks" rows="3" required>${abs.adminRemarks || ''}</textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Save Remark</button>
        </form>
      `);
    }
    return;
  }

  if (action === 'open-desk-correction') {
    const u = appState.data.users.find(x => x.id === target.dataset.id);
    if (u) {
      openModal(`Registration-Desk Correction — ${u.id}`, `
        <form id="desk-correction-form" data-id="${u.id}">
          <div class="form-group">
            <label>Participant Name *</label>
            <input class="input" type="text" name="name" value="${u.name}" required />
          </div>
          <div class="form-group">
            <label>Contact *</label>
            <input class="input" type="text" name="contact" value="${u.contact}" required />
          </div>
          <div class="form-group">
            <label>Attendance Mode *</label>
            <select class="input" name="attendanceMode">
              <option value="Offline" ${u.attendanceMode === 'Offline' ? 'selected' : ''}>Offline</option>
              <option value="Online" ${u.attendanceMode === 'Online' ? 'selected' : ''}>Online</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Save Correction</button>
        </form>
      `);
    }
    return;
  }

  if (action === 'open-evaluate') {
    const abs = appState.data.abstracts.find(a => a.id === target.dataset.id);
    const assignmentId = target.dataset.assignment;
    const existing = appState.data.evaluations.find(ev => ev.abstractId === abs?.id);
    if (abs) {
      openModal(`Evaluate Abstract — ${abs.id}`, `
        <div style="margin-bottom:14px;">
          <div style="font-weight:700; color:#0f172a;">${abs.title}</div>
          <div style="font-size:12.5px; color:#64748b; margin-top:4px;">${abs.description}</div>
        </div>
        <form id="evaluate-abstract-form" data-abstract-id="${abs.id}" data-assignment-id="${assignmentId}">
          <div class="form-grid-2">
            <div class="form-group">
              <label>Score (0–100) *</label>
              <input class="input" type="number" name="score" min="0" max="100" value="${existing?.score ?? 85}" required />
            </div>
            <div class="form-group">
              <label>Decision *</label>
              <select class="input" name="decision">
                <option value="Recommended" ${existing?.decision === 'Recommended' ? 'selected' : ''}>Recommended</option>
                <option value="Needs Revision" ${existing?.decision === 'Needs Revision' ? 'selected' : ''}>Needs Revision</option>
                <option value="Not Recommended" ${existing?.decision === 'Not Recommended' ? 'selected' : ''}>Not Recommended</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Remarks *</label>
            <textarea class="input" name="remarks" rows="3" required>${existing?.remarks || ''}</textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Submit Evaluation &rarr;</button>
        </form>
      `);
    }
  }
});

// Input & Select changes
document.addEventListener('input', (e) => {
  if (e.target.id === 'global-search') {
    appState.filters.globalQuery = e.target.value;
    const cursorPos = e.target.selectionStart;
    render();
    const input = document.getElementById('global-search');
    if (input) {
      input.focus();
      input.setSelectionRange(cursorPos, cursorPos);
    }
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'login-role') {
    appState.selectedRole = e.target.value;
    const emailInput = document.getElementById('login-email');
    if (emailInput) emailInput.value = `${e.target.value.toLowerCase()}@picet.org`;
    return;
  }

  const filterKey = e.target.dataset.filter;
  if (filterKey) {
    appState.filters[filterKey] = e.target.value;
    render();
    return;
  }

  if (e.target.dataset.action === 'change-user-mode') {
    const u = appState.data.users.find(x => x.id === e.target.dataset.id);
    if (u) {
      u.attendanceMode = e.target.value;
      const att = appState.data.attendance.find(a => a.participantId === u.id);
      if (att) {
        att.mode = u.attendanceMode;
        att.method = u.attendanceMode === 'Offline' ? 'QR Scan' : 'Online Check-in';
      }
      saveState(appState.data);
      render();
      showToast(`Updated ${u.name} mode to ${u.attendanceMode}`);
    }
    return;
  }

  if (e.target.dataset.action === 'assign-evaluator') {
    const abstractId = e.target.dataset.id;
    const evaluatorId = e.target.value;
    const evUser = appState.data.users.find(u => u.id === evaluatorId);

    appState.data.assignments = appState.data.assignments.filter(a => a.abstractId !== abstractId);
    if (evUser) {
      appState.data.assignments.push({
        id: `ASN-${Date.now().toString().slice(-3)}`,
        abstractId,
        evaluatorId: evUser.id,
        evaluatorName: evUser.name,
        assignedAt: nowStamp().split(' ')[0]
      });
      showToast(`Assigned ${evUser.name} to ${abstractId}`);
    } else {
      showToast(`Unassigned evaluator for ${abstractId}`);
    }
    saveState(appState.data);
    render();
  }
});

// Form submissions
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const fd = new FormData(form);

  if (form.id === 'login-form') {
    loginAs(fd.get('role') || 'Admin', null, fd.get('email'));
    return;
  }

  if (form.id === 'register-form') {
    const id = `USR-${200 + appState.data.users.length + 1}`;
    const newUser = {
      id,
      name: fd.get('fullName'),
      email: fd.get('email'),
      contact: fd.get('contact'),
      role: 'User',
      affiliation: fd.get('affiliation'),
      attendanceMode: fd.get('attendanceMode') || 'Offline',
      coAuthors: ''
    };
    appState.data.users.push(newUser);
    appState.data.attendance.push({
      id: `ATT-${Date.now().toString().slice(-3)}`,
      participantId: id,
      participantName: newUser.name,
      mode: newUser.attendanceMode,
      method: newUser.attendanceMode === 'Offline' ? 'QR Scan' : 'Online Check-in',
      status: 'Not Checked In',
      dateTime: '—'
    });
    saveState(appState.data);
    loginAs('User', newUser.name, newUser.email);
    return;
  }

  if (form.id === 'add-user-form') {
    const id = `USR-${100 + appState.data.users.length + 1}`;
    const newUser = {
      id,
      name: fd.get('name'),
      email: fd.get('email'),
      contact: fd.get('contact'),
      role: fd.get('role'),
      affiliation: fd.get('affiliation'),
      attendanceMode: fd.get('attendanceMode'),
      coAuthors: ''
    };
    appState.data.users.push(newUser);
    if (newUser.role === 'User') {
      appState.data.attendance.push({
        id: `ATT-${Date.now().toString().slice(-3)}`,
        participantId: id,
        participantName: newUser.name,
        mode: newUser.attendanceMode,
        method: newUser.attendanceMode === 'Offline' ? 'QR Scan' : 'Online Check-in',
        status: 'Not Checked In',
        dateTime: '—'
      });
    }
    saveState(appState.data);
    closeModal();
    render();
    showToast(`Added ${newUser.name} (${newUser.role})`);
    return;
  }

  if (form.id === 'admin-remark-form') {
    const abs = appState.data.abstracts.find(a => a.id === form.dataset.id);
    if (abs) {
      abs.adminRemarks = fd.get('adminRemarks');
      saveState(appState.data);
      closeModal();
      render();
      showToast(`Updated admin remark for ${abs.id}`);
    }
    return;
  }

  if (form.id === 'desk-correction-form') {
    const u = appState.data.users.find(x => x.id === form.dataset.id);
    if (u) {
      u.name = fd.get('name');
      u.contact = fd.get('contact');
      u.attendanceMode = fd.get('attendanceMode');
      const att = appState.data.attendance.find(a => a.participantId === u.id);
      if (att) {
        att.participantName = u.name;
        att.mode = u.attendanceMode;
        att.method = u.attendanceMode === 'Offline' ? 'QR Scan' : 'Online Check-in';
      }
      saveState(appState.data);
      closeModal();
      render();
      showToast(`Saved desk correction for ${u.name}`);
    }
    return;
  }

  if (form.id === 'qr-attendance-form' || form.id === 'online-attendance-form') {
    const participantId = fd.get('participantId');
    if (!participantId) return;
    const participant = appState.data.users.find(u => u.id === participantId);
    const isOffline = form.id === 'qr-attendance-form';
    let att = appState.data.attendance.find(a => a.participantId === participantId);
    if (!att && participant) {
      att = {
        id: `ATT-${Date.now().toString().slice(-3)}`,
        participantId,
        participantName: participant.name,
        mode: isOffline ? 'Offline' : 'Online',
        method: isOffline ? 'QR Scan' : 'Online Check-in',
        status: 'Present',
        dateTime: nowStamp()
      };
      appState.data.attendance.unshift(att);
    } else if (att) {
      att.mode = isOffline ? 'Offline' : 'Online';
      att.method = isOffline ? 'QR Scan' : 'Online Check-in';
      att.status = 'Present';
      att.dateTime = nowStamp();
    }
    saveState(appState.data);
    render();
    showToast(`Recorded ${isOffline ? 'Offline QR' : 'Online'} attendance for ${participant?.name || participantId}`);
    return;
  }

  if (form.id === 'evaluate-abstract-form') {
    const abstractId = form.dataset.abstractId;
    const assignmentId = form.dataset.assignmentId;
    const evaluator = appState.data.users.find(u => u.id === appState.currentUser?.id)
      || appState.data.users.find(u => u.role === 'Evaluator');

    const idx = appState.data.evaluations.findIndex(ev => ev.abstractId === abstractId);
    const record = {
      id: idx >= 0 ? appState.data.evaluations[idx].id : `EVL-${Date.now().toString().slice(-3)}`,
      assignmentId,
      abstractId,
      evaluatorId: evaluator?.id || 'USR-104',
      evaluatorName: evaluator?.name || 'Evaluator',
      score: Number(fd.get('score')),
      decision: fd.get('decision'),
      remarks: fd.get('remarks'),
      submittedAt: nowStamp()
    };
    if (idx >= 0) appState.data.evaluations[idx] = record;
    else appState.data.evaluations.push(record);

    saveState(appState.data);
    closeModal();
    render();
    showToast(`Evaluation submitted for ${abstractId}`);
    return;
  }

  if (form.id === 'author-profile-form') {
    const u = appState.data.users.find(x => x.id === form.dataset.id);
    if (u) {
      u.name = fd.get('name');
      u.email = fd.get('email');
      u.contact = fd.get('contact');
      u.affiliation = fd.get('affiliation');
      u.coAuthors = fd.get('coAuthors');
      if (appState.currentUser) {
        appState.currentUser.name = u.name;
        appState.currentUser.email = u.email;
      }
      saveState(appState.data);
      render();
      showToast('Author & co-author details saved.');
    }
    return;
  }

  if (form.id === 'submit-abstract-form') {
    const author = appState.data.users.find(u => u.id === form.dataset.authorId);
    const nextNum = 101 + appState.data.abstracts.length;
    const paperNum = String(appState.data.abstracts.length + 1).padStart(3, '0');
    const newAbs = {
      id: `AB-2027-${nextNum}`,
      paperId: `PICET-P-${paperNum}`,
      authorId: author?.id || 'USR-201',
      authorName: author?.name || 'Author',
      authorEmail: author?.email || '',
      coAuthors: fd.get('coAuthors') || '',
      title: fd.get('title'),
      description: fd.get('description'),
      topic: fd.get('topic'),
      submittedAt: nowStamp().split(' ')[0],
      adminRemarks: 'Submitted'
    };
    appState.data.abstracts.unshift(newAbs);
    saveState(appState.data);
    render();
    showToast(`Abstract ${newAbs.id} submitted!`);
    return;
  }

  if (form.id === 'attendance-mode-form') {
    const u = appState.data.users.find(x => x.id === form.dataset.id);
    if (u) {
      u.attendanceMode = fd.get('attendanceMode');
      let att = appState.data.attendance.find(a => a.participantId === u.id);
      if (att) {
        att.mode = u.attendanceMode;
        att.method = u.attendanceMode === 'Offline' ? 'QR Scan' : 'Online Check-in';
      } else {
        appState.data.attendance.push({
          id: `ATT-${Date.now().toString().slice(-3)}`,
          participantId: u.id,
          participantName: u.name,
          mode: u.attendanceMode,
          method: u.attendanceMode === 'Offline' ? 'QR Scan' : 'Online Check-in',
          status: 'Not Checked In',
          dateTime: '—'
        });
      }
      saveState(appState.data);
      render();
      showToast(`Attendance mode saved as ${u.attendanceMode}`);
    }
  }
});

// Initial render
render();
