import { CONFERENCE_TRACKS } from '../data.js';
import { ICONS } from '../icons.js';

function filterByQuery(text, q) {
  if (!q) return true;
  return (text || '').toLowerCase().includes(q.toLowerCase());
}

export function renderEvaluatorPage(page, state, filters, currentUser) {
  const q = filters.globalQuery || '';
  const evalUser = state.users.find(u => u.role === 'Evaluator' && (u.email === currentUser?.email || u.name === currentUser?.name))
    || state.users.find(u => u.role === 'Evaluator');

  const myAssignments = state.assignments.filter(asn => asn.evaluatorId === evalUser?.id);
  const assignedAbstracts = myAssignments
    .map(asn => ({
      assignment: asn,
      abstract: state.abstracts.find(a => a.id === asn.abstractId)
    }))
    .filter(item => item.abstract);

  if (page === 'home') {
    return `
      <div class="page-banner">
        <div>
          <h1>Welcome, ${evalUser?.name || 'Evaluator'}!</h1>
          <p>View abstracts assigned to you, review title/description/topic, and submit scores and remarks</p>
        </div>
        <button class="btn btn-primary btn-sm" data-action="nav-page" data-page="assigned">Open Assigned Abstracts &rarr;</button>
      </div>

      <div class="stats-grid" style="grid-template-columns: repeat(2, 1fr);">
        <div class="stat-card">
          <div class="stat-card-top"><span>Assigned Abstracts</span><span class="stat-icon">${ICONS.fileText}</span></div>
          <div class="stat-value"><span>${assignedAbstracts.length}</span><span class="stat-delta">Allocated to You</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-card-top"><span>Conference Tracks</span><span class="stat-icon">${ICONS.leaf}</span></div>
          <div class="stat-value"><span>4</span><span class="stat-delta">PiCET 2027</span></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Your Assigned Abstracts</span>
          <button class="btn btn-soft btn-sm" data-action="nav-page" data-page="assigned">Review All &rarr;</button>
        </div>
        ${assignedAbstracts.length === 0 ? `<p style="color:var(--slate-500); font-size:13.5px;">No abstracts assigned to you yet.</p>` : assignedAbstracts.map(({ assignment, abstract }) => `
          <div class="list-item">
            <div>
              <strong>${abstract.id}</strong> &mdash; ${abstract.title}
              <div style="font-size:12px; color:var(--slate-500);">Assignment: ${assignment.id} &bull; ${abstract.topic}</div>
            </div>
            <button class="btn btn-primary btn-sm" data-action="open-evaluate" data-id="${abstract.id}" data-assignment="${assignment.id}">
              Evaluate &amp; Submit
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  // Assigned Abstracts (No evaluator-side evaluation-status checking screen)
  const filtered = assignedAbstracts.filter(({ abstract }) =>
    filterByQuery(`${abstract.id} ${abstract.title} ${abstract.topic} ${abstract.description}`, q)
  );

  return `
    <div class="page-banner">
      <div>
        <h1>Assigned Abstracts</h1>
        <p>Review abstracts assigned to you and submit your evaluation score, remarks, and decision</p>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Assignment / Abstract ID</th>
            <th>Title &amp; Description</th>
            <th>Topic</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.length === 0 ? `
            <tr><td colspan="4" style="text-align:center; color:var(--slate-500); padding:24px;">No assigned abstracts match your search.</td></tr>
          ` : filtered.map(({ assignment, abstract }) => `
            <tr>
              <td>
                <strong>${abstract.id}</strong>
                <div style="font-size:12px; color:var(--slate-500);">${assignment.id}</div>
              </td>
              <td style="max-width:420px;">
                <div style="font-weight:600; color:var(--slate-900);">${abstract.title}</div>
                <div style="font-size:12.5px; color:var(--slate-500); margin-top:4px;">${abstract.description}</div>
              </td>
              <td>${abstract.topic}</td>
              <td>
                <button class="btn btn-primary btn-sm" data-action="open-evaluate" data-id="${abstract.id}" data-assignment="${assignment.id}">
                  Evaluate &amp; Submit
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function renderUserPage(page, state, filters, currentUser) {
  const q = filters.globalQuery || '';
  const user = state.users.find(u => u.role === 'User' && (u.email === currentUser?.email || u.name === currentUser?.name))
    || state.users.find(u => u.role === 'User');

  if (page === 'author-details') {
    return `
      <div class="page-banner">
        <div>
          <h1>Author &amp; Co-Author Details</h1>
          <p>Manage your submitting author profile and add co-author information</p>
        </div>
        <span class="badge badge-green">Registration ID: ${user.id}</span>
      </div>

      <div class="dash-grid-2">
        <div class="card">
          <h3 class="card-title" style="color:#0f172a;">Submitting Author &amp; Co-Authors</h3>
          <p style="margin:-8px 0 16px; font-size:13.5px; color:#64748b;">The corresponding author and co-authors for this registration.</p>
          <form id="author-profile-form" data-id="${user.id}">
            <div class="form-grid-2">
              <div class="form-group">
                <label>Full Name *</label>
                <input class="input" type="text" name="name" value="${user.name}" required />
              </div>
              <div class="form-group">
                <label>Email Address *</label>
                <input class="input" type="email" name="email" value="${user.email}" required />
              </div>
            </div>
            <div class="form-grid-2">
              <div class="form-group">
                <label>Contact Number *</label>
                <input class="input" type="text" name="contact" value="${user.contact}" required />
              </div>
              <div class="form-group">
                <label>Affiliation *</label>
                <input class="input" type="text" name="affiliation" value="${user.affiliation || ''}" required />
              </div>
            </div>
            <div class="form-group">
              <label>Co-Author Details (Comma-separated names &amp; affiliations)</label>
              <input class="input" type="text" name="coAuthors" value="${user.coAuthors || ''}" placeholder="e.g., Dr. K. Verma, Sneha Patel" />
            </div>
            <button type="submit" class="btn btn-primary">Save Author &amp; Co-Author Details</button>
          </form>
        </div>

        <div class="card" style="background:linear-gradient(155deg, var(--green-50), #ffffff);">
          <h3 class="card-title" style="color:#0f172a;">Participant Summary</h3>
          <div style="border:1px solid var(--green-200); border-radius:14px; padding:20px; background:var(--white);">
            <span class="badge badge-green">Mode: ${user.attendanceMode}</span>
            <h2 style="margin:12px 0 4px; color:#0f172a;">${user.name}</h2>
            <p style="margin:0 0 12px; color:#1e293b; font-weight:600; font-size:14px;">${user.affiliation || 'Parul University'}</p>
            <div style="font-size:13.5px; color:#64748b; display:flex; flex-direction:column; gap:6px;">
              <div><strong>Registration ID:</strong> ${user.id}</div>
              <div><strong>Email:</strong> ${user.email}</div>
              <div><strong>Contact:</strong> ${user.contact}</div>
              <div><strong>Co-Authors:</strong> ${user.coAuthors || 'None added'}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (page === 'submit-abstract') {
    const myAbstracts = state.abstracts.filter(a =>
      a.authorId === user.id &&
      filterByQuery(`${a.id} ${a.title} ${a.topic} ${a.description}`, q)
    );

    return `
      <div class="page-banner">
        <div>
          <h1>Submit Abstract</h1>
          <p>Submit your abstract title, description, topic, and co-author details (abstracts only; no full paper upload)</p>
        </div>
      </div>

      <div class="dash-grid-2">
        <div class="card">
          <h3 class="card-title" style="color:#0f172a;">New Abstract Submission</h3>
          <form id="submit-abstract-form" data-author-id="${user.id}">
            <div class="form-group">
              <label>Abstract Title *</label>
              <input class="input" type="text" name="title" placeholder="Enter abstract title" required />
            </div>
            <div class="form-group">
              <label>Conference Track / Topic *</label>
              <select class="input" name="topic" required>
                ${CONFERENCE_TRACKS.map(t => `<option value="${t}">${t}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Co-Authors</label>
              <input class="input" type="text" name="coAuthors" value="${user.coAuthors || ''}" placeholder="Co-author names" />
            </div>
            <div class="form-group">
              <label>Abstract Description *</label>
              <textarea class="input" name="description" rows="4" placeholder="Enter abstract description..." required></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Submit Abstract &rarr;</button>
          </form>
        </div>

        <div class="card">
          <h3 class="card-title" style="color:#0f172a;">Your Submitted Abstracts (${myAbstracts.length})</h3>
          <p style="margin:-8px 0 14px; font-size:13px; color:#64748b;">
            Stored abstract records for your registration.
          </p>
          ${myAbstracts.length === 0 ? `<p style="color:var(--slate-500); font-size:13.5px;">No abstracts submitted yet.</p>` : myAbstracts.map(a => `
            <div class="list-item" style="align-items:flex-start;">
              <div>
                <div style="font-weight:700; color:#0f172a;">${a.id} &mdash; ${a.title}</div>
                <div style="font-size:12.5px; color:#1e293b; margin-top:2px;">${a.topic}</div>
                <div style="font-size:12px; color:#64748b; margin-top:4px;">Co-Authors: ${a.coAuthors || 'None'} &bull; Submitted: ${a.submittedAt}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Attendance Mode & Venue / Conference Participation
  return `
    <div class="page-banner">
      <div>
        <h1>Attendance Mode &amp; Conference Venue</h1>
        <p>Select your participation mode (Online or Offline) and view attendance instructions</p>
      </div>
      <span class="badge badge-green">Selected: ${user.attendanceMode}</span>
    </div>

    <div class="dash-grid-2">
      <div class="card">
        <h3 class="card-title" style="color:#0f172a;">Select Attendance Mode</h3>
        <p style="margin:-8px 0 16px; font-size:13.5px; color:#64748b;">
          Choose whether you will attend PiCET 2027 Online or Offline at the venue.
        </p>
        <form id="attendance-mode-form" data-id="${user.id}">
          <div class="form-group">
            <label>Participation Mode *</label>
            <select class="input" name="attendanceMode">
              <option value="Offline" ${user.attendanceMode === 'Offline' ? 'selected' : ''}>Offline (Attend at Venue — QR Attendance)</option>
              <option value="Online" ${user.attendanceMode === 'Online' ? 'selected' : ''}>Online (Virtual — Approved Online Check-in)</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">Save Attendance Mode</button>
        </form>
      </div>

      <div class="card">
        <h3 class="card-title" style="color:#0f172a;">
          ${user.attendanceMode === 'Online' ? 'Online Conference Access' : 'Offline Venue & QR Pass'}
        </h3>
        ${user.attendanceMode === 'Online' ? `
          <p style="margin:0 0 12px; font-size:14px; color:#1e293b;">
            You are registered for <strong>Online Participation</strong>.
          </p>
          <div class="list-item"><span><strong>Participant ID</strong></span><span>${user.id}</span></div>
          <div class="list-item"><span><strong>Attendance Method</strong></span><span>Approved Online Check-in</span></div>
          <div class="list-item"><span><strong>Portal Access</strong></span><span>PiCET Virtual Session Link (March 12–14, 2027)</span></div>
        ` : `
          <p style="margin:0 0 12px; font-size:14px; color:#1e293b;">
            You are registered for <strong>Offline Venue Participation</strong>. Present your Registration ID at the desk for QR attendance.
          </p>
          <div class="list-item"><span><strong>QR Registration ID</strong></span><strong>${user.id}</strong></div>
          <div class="list-item"><span><strong>Venue</strong></span><span>Parul University Campus, Vadodara, India</span></div>
          <div class="list-item"><span><strong>Dates</strong></span><span>March 12–14, 2027 (09:00 AM – 05:30 PM)</span></div>
        `}
      </div>
    </div>
  `;
}
