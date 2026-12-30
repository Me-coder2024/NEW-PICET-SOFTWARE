import { CONFERENCE_TRACKS } from '../data.js';
import { ICONS } from '../icons.js';
import { statusBadge } from './shell.js';

function filterByQuery(text, q) {
  if (!q) return true;
  return (text || '').toLowerCase().includes(q.toLowerCase());
}

export function renderAdminPage(page, state, filters) {
  const q = filters.globalQuery || '';
  const evaluators = state.users.filter(u => u.role === 'Evaluator');

  if (page === 'home') {
    const presentCount = state.attendance.filter(a => a.status === 'Present').length;
    const totalAuthors = state.users.filter(u => u.role === 'User').length;
    const totalStaff = state.users.filter(u => u.role === 'Staff').length;
    const totalEvaluators = state.users.filter(u => u.role === 'Evaluator').length;

    return `
      <div class="page-banner">
        <div>
          <h1>Welcome Back, Admin!</h1>
          <p>PiCET 2027 Conference Management &mdash; Users, Abstracts, Assignments, Evaluations &amp; Attendance</p>
        </div>
      </div>

      <div class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));">
        <div class="stat-card">
          <div class="stat-card-top"><span>Total Users</span><span class="stat-icon">${ICONS.users}</span></div>
          <div class="stat-value"><span>${state.users.length}</span><span class="stat-delta">All Roles</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Total Author</span><span class="stat-icon">${ICONS.user}</span></div>
          <div class="stat-value"><span>${totalAuthors}</span><span class="stat-delta">Authors</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Total Staff</span><span class="stat-icon">${ICONS.users}</span></div>
          <div class="stat-value"><span>${totalStaff}</span><span class="stat-delta">Desk Staff</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Total Evaluator</span><span class="stat-icon">${ICONS.clipboardCheck}</span></div>
          <div class="stat-value"><span>${totalEvaluators}</span><span class="stat-delta">Reviewers</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Abstracts</span><span class="stat-icon">${ICONS.bookOpen}</span></div>
          <div class="stat-value"><span>${state.abstracts.length}</span><span class="stat-delta">Submitted</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Evaluation</span><span class="stat-icon">${ICONS.listChecks}</span></div>
          <div class="stat-value"><span>${state.evaluations.length}</span><span class="stat-delta">${state.assignments.length} Assigned</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Attendance</span><span class="stat-icon">${ICONS.shieldCheck}</span></div>
          <div class="stat-value"><span>${presentCount} / ${state.attendance.length}</span><span class="stat-delta">Present</span></div>
        </div>
      </div>

      <div class="dash-grid-2">
        <div class="card">
          <div class="card-title">
            <span>Conference Tracks (4)</span>
            <button class="btn btn-soft btn-sm" data-action="nav-page" data-page="abstracts">View Abstracts &rarr;</button>
          </div>
          ${CONFERENCE_TRACKS.map((track, i) => `
            <div class="list-item">
              <span style="display:flex; align-items:center; gap:9px;">
                <span style="color:var(--green-700);">${ICONS.leaf}</span>
                <span><strong>Track 0${i + 1}:</strong> ${track}</span>
              </span>
              <span class="badge badge-green">Active</span>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="card-title">
            <span>Recent Evaluations (Admin Monitoring)</span>
            <button class="btn btn-soft btn-sm" data-action="nav-page" data-page="evaluator">Assign &amp; Monitor &rarr;</button>
          </div>
          ${state.evaluations.length === 0 ? `<p style="color:var(--slate-500); font-size:13.5px;">No evaluations submitted yet.</p>` : state.evaluations.map(ev => `
            <div class="list-item">
              <div>
                <strong>${ev.abstractId}</strong> &mdash; ${ev.evaluatorName}
                <div style="font-size:12px; color:var(--slate-500);">${ev.remarks}</div>
              </div>
              <span class="badge badge-green">Score: ${ev.score}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (page === 'users') {
    const list = state.users.filter(u =>
      filterByQuery(`${u.id} ${u.name} ${u.email} ${u.role} ${u.affiliation}`, q) &&
      (!filters.roleFilter || u.role === filters.roleFilter)
    );
    return `
      <div class="page-banner">
        <div>
          <h1>Manage Users (D1)</h1>
          <p>Manage Author, Evaluator, and Staff accounts and attendance modes</p>
        </div>
        <button class="btn btn-primary" data-action="open-add-user">+ Add Account</button>
      </div>

      <div class="filter-bar">
        <select class="input" data-filter="roleFilter">
          <option value="">All Roles</option>
          <option value="User" ${filters.roleFilter === 'User' ? 'selected' : ''}>User / Author</option>
          <option value="Evaluator" ${filters.roleFilter === 'Evaluator' ? 'selected' : ''}>Evaluator</option>
          <option value="Staff" ${filters.roleFilter === 'Staff' ? 'selected' : ''}>Staff</option>
          <option value="Admin" ${filters.roleFilter === 'Admin' ? 'selected' : ''}>Admin</option>
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User ID</th>
              <th>Name &amp; Affiliation</th>
              <th>Email &amp; Contact</th>
              <th>Role</th>
              <th>Attendance Mode</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(u => `
              <tr>
                <td><strong>${u.id}</strong></td>
                <td>
                  <div style="font-weight:600; color:var(--slate-900);">${u.name}</div>
                  <small style="color:var(--slate-500);">${u.affiliation || '—'}</small>
                </td>
                <td>
                  <div>${u.email}</div>
                  <small style="color:var(--slate-500);">${u.contact}</small>
                </td>
                <td><span class="badge badge-slate">${u.role}</span></td>
                <td>
                  <select class="input" style="padding:6px 10px; font-size:13px;" data-action="change-user-mode" data-id="${u.id}">
                    <option value="Offline" ${u.attendanceMode === 'Offline' ? 'selected' : ''}>Offline</option>
                    <option value="Online" ${u.attendanceMode === 'Online' ? 'selected' : ''}>Online</option>
                  </select>
                </td>
                <td>
                  <button class="btn btn-danger btn-sm" data-action="remove-user" data-id="${u.id}">Remove</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  if (page === 'abstracts') {
    const list = state.abstracts.filter(a =>
      filterByQuery(`${a.id} ${a.title} ${a.authorName} ${a.topic} ${a.description}`, q) &&
      (!filters.track || a.topic === filters.track)
    );
    return `
      <div class="page-banner">
        <div>
          <h1>Abstract Management (D2)</h1>
          <p>View submitted abstracts, co-authors, and manage admin remarks (abstracts only; no full paper files)</p>
        </div>
      </div>

      <div class="filter-bar">
        <select class="input" data-filter="track">
          <option value="">All 4 Tracks</option>
          ${CONFERENCE_TRACKS.map(t => `<option value="${t}" ${filters.track === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Abstract Id</th>
              <th>Paper Id</th>
              <th>Title and Abstract</th>
              <th>Author and Co-Author</th>
              <th>Email</th>
              <th>Admin Remarks</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(a => {
              const authorUser = state.users.find(u => u.id === a.authorId);
              const authorEmail = a.authorEmail || authorUser?.email || '—';
              return `
                <tr>
                  <td><strong>${a.id}</strong></td>
                  <td><span class="badge badge-slate">${a.paperId || 'PICET-P-000'}</span></td>
                  <td style="max-width:340px;">
                    <div style="font-weight:600; color:var(--slate-900);">${a.title}</div>
                    <div style="font-size:12.5px; color:var(--slate-500); margin-top:3px;">${a.description}</div>
                  </td>
                  <td>
                    <div style="font-weight:600;">${a.authorName}</div>
                    <small style="color:var(--slate-500);">Co: ${a.coAuthors || 'None'}</small>
                  </td>
                  <td>${authorEmail}</td>
                  <td>${a.adminRemarks || '—'}</td>
                  <td><button class="btn btn-secondary btn-sm" data-action="edit-admin-remark" data-id="${a.id}">Remark</button></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  if (page === 'evaluator') {
    const list = state.abstracts.filter(a => filterByQuery(`${a.id} ${a.title} ${a.topic}`, q));
    return `
      <div class="page-banner">
        <div>
          <h1>Assign Evaluator &amp; Monitor Evaluations (D3 &amp; D4)</h1>
          <p>Allocate abstracts to evaluators and monitor submitted scores and remarks</p>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Abstract ID</th>
              <th>Topic &amp; Track</th>
              <th>Assigned Evaluator (D3)</th>
              <th>Score (D4)</th>
              <th>Decision</th>
              <th>Evaluator Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(a => {
              const asn = state.assignments.find(x => x.abstractId === a.id);
              const evl = state.evaluations.find(x => x.abstractId === a.id);
              return `
                <tr>
                  <td><strong>${a.id}</strong></td>
                  <td>
                    <div style="font-weight:600; color:var(--slate-900);">${a.title}</div>
                    <small style="color:var(--slate-500);">${a.topic}</small>
                  </td>
                  <td>
                    <select class="input" style="padding:6px 10px; font-size:13px;" data-action="assign-evaluator" data-id="${a.id}">
                      <option value="">Unassigned</option>
                      ${evaluators.map(ev => `<option value="${ev.id}" ${asn?.evaluatorId === ev.id ? 'selected' : ''}>${ev.name}</option>`).join('')}
                    </select>
                  </td>
                  <td><strong>${evl ? `${evl.score} / 100` : '—'}</strong></td>
                  <td>${evl ? statusBadge(evl.decision) : '<span class="badge badge-amber">Awaiting Review</span>'}</td>
                  <td>${evl ? evl.remarks : '—'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // Attendance & Staff Monitoring (D5)
  const attList = state.attendance.filter(a => filterByQuery(`${a.participantId} ${a.participantName} ${a.mode} ${a.status}`, q));
  return `
    <div class="page-banner">
      <div>
        <h1>Staff &amp; Attendance Monitoring (D5)</h1>
        <p>Monitor selected Online/Offline participation modes and recorded attendance timestamps</p>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Participant ID</th>
            <th>Participant</th>
            <th>Mode</th>
            <th>Method</th>
            <th>Status</th>
            <th>Date &amp; Time</th>
          </tr>
        </thead>
        <tbody>
          ${attList.map(a => `
            <tr>
              <td><strong>${a.participantId}</strong></td>
              <td>
                <div style="font-weight:600; color:var(--slate-900);">${a.participantName}</div>
                <small style="color:var(--slate-500);">${a.id}</small>
              </td>
              <td><span class="badge ${a.mode === 'Offline' ? 'badge-blue' : 'badge-green'}">${a.mode}</span></td>
              <td>${a.method}</td>
              <td>${statusBadge(a.status)}</td>
              <td>${a.dateTime}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function renderStaffPage(page, state, filters) {
  const q = filters.globalQuery || '';
  const participants = state.users.filter(u => u.role === 'User');
  const offlineCount = participants.filter(p => p.attendanceMode === 'Offline').length;
  const onlineCount = participants.filter(p => p.attendanceMode === 'Online').length;
  const presentCount = state.attendance.filter(a => a.status === 'Present').length;

  if (page === 'home') {
    return `
      <div class="page-banner">
        <div>
          <h1>Welcome, Staff!</h1>
          <p>Registration-Desk Operations &mdash; Participant List, Offline QR Attendance &amp; Online Attendance Support</p>
        </div>
        <span class="badge badge-green">Attendance Desk</span>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-card-top"><span>Registered Participants</span><span class="stat-icon">${ICONS.users}</span></div>
          <div class="stat-value"><span>${participants.length}</span><span class="stat-delta">Active</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Offline Attendees</span><span class="stat-icon">${ICONS.mapPin}</span></div>
          <div class="stat-value"><span>${offlineCount}</span><span class="stat-delta">QR Scan</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Online Attendees</span><span class="stat-icon">${ICONS.clipboardCheck}</span></div>
          <div class="stat-value"><span>${onlineCount}</span><span class="stat-delta">Online Check-in</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Checked In</span><span class="stat-icon">${ICONS.shieldCheck}</span></div>
          <div class="stat-value"><span>${presentCount}</span><span class="stat-delta">Recorded</span></div>
        </div>
      </div>

      <div class="dash-grid-2">
        <div class="card">
          <div class="card-title"><span>Staff Operations</span></div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <button class="btn btn-soft" style="justify-content:space-between;" data-action="nav-page" data-page="participants">
              <span>View Participant List &amp; Handle Desk Corrections</span><span>&rarr;</span>
            </button>
            <button class="btn btn-primary" style="justify-content:space-between;" data-action="nav-page" data-page="attendance">
              <span>Record Offline QR / Online Attendance</span><span>&rarr;</span>
            </button>
          </div>
        </div>

        <div class="card">
          <div class="card-title"><span>Recent Attendance Records</span></div>
          ${state.attendance.map(a => `
            <div class="list-item">
              <div>
                <strong>${a.participantName}</strong> (${a.participantId})
                <div style="font-size:12px; color:var(--slate-500);">${a.mode} &bull; ${a.method} &bull; ${a.dateTime}</div>
              </div>
              ${statusBadge(a.status)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (page === 'participants') {
    const list = participants.filter(p => filterByQuery(`${p.id} ${p.name} ${p.email} ${p.attendanceMode}`, q));
    return `
      <div class="page-banner">
        <div>
          <h1>Participant List</h1>
          <p>View registered participant names, registration IDs, selected attendance modes, and handle desk corrections</p>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Registration ID</th>
              <th>Participant Name &amp; Affiliation</th>
              <th>Contact</th>
              <th>Selected Mode</th>
              <th>Registration-Desk Action</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(p => `
              <tr>
                <td><strong>${p.id}</strong></td>
                <td>
                  <div style="font-weight:600; color:var(--slate-900);">${p.name}</div>
                  <small style="color:var(--slate-500);">${p.affiliation}</small>
                </td>
                <td>${p.contact}</td>
                <td><span class="badge ${p.attendanceMode === 'Offline' ? 'badge-blue' : 'badge-green'}">${p.attendanceMode}</span></td>
                <td>
                  <button class="btn btn-secondary btn-sm" data-action="open-desk-correction" data-id="${p.id}">Desk Correction</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // Record Attendance (Offline QR + Online Support)
  const attList = state.attendance.filter(a => filterByQuery(`${a.participantId} ${a.participantName} ${a.mode}`, q));
  return `
    <div class="page-banner">
      <div>
        <h1>Record Attendance (D5)</h1>
        <p>Record offline attendance via QR scan and support approved online attendance check-in</p>
      </div>
    </div>

    <div class="dash-grid-2">
      <div class="card">
        <h3 class="card-title">Quick QR Scan (Offline Attendance)</h3>
        <form id="qr-attendance-form">
          <div class="form-group">
            <label>Select or Scan Participant ID *</label>
            <select class="input" name="participantId" required>
              ${participants.map(p => `<option value="${p.id}">${p.id} &mdash; ${p.name} (${p.attendanceMode})</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Record Offline QR Attendance</button>
        </form>
      </div>

      <div class="card">
        <h3 class="card-title">Online Attendance Support</h3>
        <p style="margin:0 0 14px; font-size:13.5px; color:var(--slate-600);">
          For participants who selected <strong>Online</strong> mode, mark attendance using the conference's approved online check-in method.
        </p>
        <form id="online-attendance-form">
          <div class="form-group">
            <label>Online Participant *</label>
            <select class="input" name="participantId" required>
              ${participants.filter(p => p.attendanceMode === 'Online').map(p => `<option value="${p.id}">${p.id} &mdash; ${p.name}</option>`).join('') || '<option value="">No Online Participants</option>'}
            </select>
          </div>
          <button type="submit" class="btn btn-soft" style="width:100%;">Record Approved Online Check-in</button>
        </form>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Participant ID</th>
            <th>Name</th>
            <th>Mode</th>
            <th>Method</th>
            <th>Status</th>
            <th>Scan / Check-in Time</th>
          </tr>
        </thead>
        <tbody>
          ${attList.map(a => `
            <tr>
              <td><strong>${a.participantId}</strong></td>
              <td style="font-weight:600; color:var(--slate-900);">${a.participantName}</td>
              <td><span class="badge ${a.mode === 'Offline' ? 'badge-blue' : 'badge-green'}">${a.mode}</span></td>
              <td>${a.method}</td>
              <td>${statusBadge(a.status)}</td>
              <td>${a.dateTime}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}
