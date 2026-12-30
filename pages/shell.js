import { ICONS } from '../icons.js';

export const ROLE_MENUS = {
  Admin: [
    { key: 'home', label: 'Home', icon: ICONS.home },
    { key: 'users', label: 'Manage Users', icon: ICONS.users },
    { key: 'abstracts', label: 'Abstracts', icon: ICONS.bookOpen },
    { key: 'evaluator', label: 'Assign Evaluator', icon: ICONS.clipboardCheck },
    { key: 'attendance', label: 'Staff & Attendance', icon: ICONS.listChecks }
  ],
  Staff: [
    { key: 'home', label: 'Home', icon: ICONS.home },
    { key: 'participants', label: 'Participant List', icon: ICONS.users },
    { key: 'attendance', label: 'Record Attendance', icon: ICONS.clipboardCheck }
  ],
  Evaluator: [
    { key: 'home', label: 'Home', icon: ICONS.home },
    { key: 'assigned', label: 'Assigned Abstracts', icon: ICONS.fileText }
  ],
  User: [
    { key: 'author-details', label: 'Author & Co-Author', icon: ICONS.user },
    { key: 'submit-abstract', label: 'Submit Abstract', icon: ICONS.bookOpen },
    { key: 'attendance-venue', label: 'Attendance & Venue', icon: ICONS.mapPin }
  ]
};

export function statusBadge(status) {
  const s = (status || '').toLowerCase();
  if (s === 'approved' || s === 'accepted' || s === 'verified') return `<span class="badge badge-green">${status}</span>`;
  if (s === 'pending' || s === 'under review' || s === 'revision') return `<span class="badge badge-amber">${status}</span>`;
  if (s === 'rejected') return `<span class="badge badge-red">${status}</span>`;
  return `<span class="badge badge-slate">${status}</span>`;
}

export function renderDashboardShell({ role, activePage, searchQuery, userName, sidebarOpen, bodyHtml }) {
  const menu = ROLE_MENUS[role] || [];
  const initials = (userName || role).slice(0, 2).toUpperCase();

  return `
    <div class="dashboard-shell">
      <aside class="sidebar ${sidebarOpen ? 'open' : ''}">
        <div class="sidebar-brand">
          <div class="brand" style="font-size: 20px; cursor:pointer;" data-action="go-home" title="Conference Home Page">
            <span class="brand-mark">${ICONS.leaf}</span>
            <span>PiCET</span>
          </div>
          <span class="sidebar-role-pill">${role} Portal</span>
        </div>

        <nav class="sidebar-nav">
          ${menu.map(item => `
            <button
              class="nav-item ${activePage === item.key ? 'active' : ''}"
              data-action="nav-page"
              data-page="${item.key}"
            >
              ${item.icon}
              <span>${item.label}</span>
            </button>
          `).join('')}

          <button class="nav-item logout-btn" data-action="logout">
            ${ICONS.logout}
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div style="display:flex; align-items:center; gap:12px; flex:1;">
            <button class="btn btn-secondary btn-sm mobile-menu-btn" data-action="toggle-sidebar">${ICONS.menu}</button>
            <div class="topbar-search">
              ${ICONS.search}
              <input
                id="global-search"
                type="text"
                placeholder="Search anything..."
                value="${(searchQuery || '').replace(/"/g, '&quot;')}"
              />
            </div>
          </div>

          <div class="topbar-right">
            <button class="btn btn-secondary btn-sm" data-action="go-home">Conference Home</button>
            <div class="user-chip">
              <span class="user-avatar">${initials}</span>
              <span>${userName || role}</span>
            </div>
          </div>
        </header>

        <main class="content-wrap">
          ${bodyHtml}
        </main>
      </div>
    </div>
  `;
}
