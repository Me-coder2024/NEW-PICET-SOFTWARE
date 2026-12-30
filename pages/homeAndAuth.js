import { CONFERENCE_TRACKS } from '../data.js';
import { ICONS } from '../icons.js';

export function renderConferenceHome() {
  return `
    <div class="home-page">
      <header class="home-nav">
        <div class="home-nav-inner">
          <div style="display:flex; align-items:center; gap:16px;">
            <a href="#top" class="brand" style="font-size: 20px;">
              <span class="brand-mark" style="background:linear-gradient(135deg, #0f766e, #15803d); width:38px; height:38px; font-weight:800; font-size:13px; letter-spacing:0.02em;">PiCET</span>
              <span style="color:#0f172a;">PiCET <span style="font-weight: 700; color: var(--green-700);">2027</span></span>
            </a>
            <span style="width:1px; height:28px; background:var(--slate-200);"></span>
            <img
              src="assets/parul-logo.png"
              alt="Parul University"
              style="height:36px; width:auto; object-fit:contain; display:block;"
            />
          </div>

          <div class="home-nav-actions">
            <button class="btn btn-primary" data-action="go-login">Login &rarr;</button>
          </div>
        </div>
      </header>

      <section id="top" class="hero-section">
        <div class="hero-inner" style="align-items: center;">
          <div style="display:flex; flex-direction:column; justify-content:center; align-items:flex-start;">
            <span class="hero-pill">${ICONS.leaf} 9th Parul University International Conference</span>
            <h1 class="hero-title" style="color:#0f172a; font-size: clamp(28px, 3.2vw, 40px); margin-bottom: 22px;">
              PiCET 2027<br/>
              <span style="font-size: 0.68em; font-weight: 700; color: #1e293b; display:block; margin-top:10px; line-height:1.35;">
                9th Parul University International Conference on Engineering and Technology (PiCET 2027)
              </span>
            </h1>

            <button class="btn btn-primary btn-lg" data-action="go-login" style="padding: 13px 28px; font-size: 15.5px;">
              Login &rarr;
            </button>
          </div>

          <div style="background:#ffffff; border:1px solid var(--green-200); border-radius:20px; padding:20px; box-shadow:var(--shadow-lg); display:flex; align-items:center; justify-content:center;">
            <img
              src="assets/partners-banner.png"
              alt="PiCET Associated Partners: eInfochips, Middlesex University, Barodaweb, IDS, Penza State University, CyberNGO"
              style="width:100%; height:auto; display:block; border-radius:12px;"
            />
          </div>
        </div>
      </section>

      <section class="home-band-green">
        <div style="max-width:1220px; margin:0 auto;">
          <div style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:rgba(255,255,255,0.85); margin-bottom:14px;">
            Conference Tracks
          </div>
          <div class="home-band-inner">
            ${CONFERENCE_TRACKS.map((track, idx) => `
              <div class="band-feature" style="background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.2); border-radius:12px; padding:16px;">
                <div class="band-feature-icon">${ICONS.leaf}</div>
                <div>
                  <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; opacity:0.85; margin-bottom:4px;">Track 0${idx + 1}</div>
                  <strong style="font-size:14px; line-height:1.35; display:block;">${track}</strong>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section id="about" class="home-section">
        <div class="home-two-col" style="grid-template-columns: 1fr 1fr; align-items: stretch;">
          <div class="card">
            <h3 class="card-title" style="color:#0f172a; font-size:18px;">About PiCET 2027</h3>
            <p style="margin:0 0 12px; color:#1e293b; font-weight:600; font-size:14.5px;">
              9th Parul University International Conference on Engineering and Technology
            </p>
            <p style="margin:0; color:#64748b; font-size:14px; line-height:1.6;">
              A premier international platform for researchers, innovators, and industry leaders to present original research across Artificial Intelligence, Networking &amp; Cybersecurity, Quantum Technologies, and Interdisciplinary Engineering Frontiers.
            </p>
          </div>

          <div class="card">
            <h3 class="card-title" style="color:#0f172a; font-size:18px;">Important Dates</h3>
            <div class="dates-grid" style="grid-template-columns: repeat(2, 1fr); gap:12px;">
              <div class="date-card">
                <small>Abstract Deadline</small>
                <strong style="color:#0f172a;">January 10, 2027</strong>
              </div>
              <div class="date-card">
                <small>Acceptance Notice</small>
                <strong style="color:#0f172a;">February 05, 2027</strong>
              </div>
              <div class="date-card">
                <small>Camera-Ready &amp; Fee</small>
                <strong style="color:#0f172a;">February 20, 2027</strong>
              </div>
              <div class="date-card">
                <small>Conference Dates</small>
                <strong style="color:#0f172a;">March 12–14, 2027</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" class="home-footer">
        <div class="home-footer-inner">
          <div>
            <strong>PiCET 2027</strong> &mdash; 9th Parul University International Conference on Engineering and Technology
          </div>
          <div>
            Helpdesk: <strong>chair@picet2027.org</strong> &bull; +91 2668 260300
          </div>
        </div>
      </footer>
    </div>
  `;
}

export function renderAuthPage({ selectedRole = 'Admin' }) {
  return `
    <div class="auth-page">
      <div class="auth-top-bar">
        <button class="btn btn-secondary btn-sm" data-action="go-home">&larr; Back to Conference Home</button>
        <span class="badge badge-green">Flow: Home Page &rarr; Login &rarr; Role Dashboards</span>
      </div>

      <div class="auth-card">
        <div class="auth-left">
          <div>
            <div class="brand" style="font-size: 24px;">
              <span class="brand-mark">${ICONS.leaf}</span>
              <span>PiCET 2027</span>
            </div>
            <h1>9th Parul University International Conference on Engineering and Technology</h1>
            <div class="auth-left-meta" style="margin-top:14px;">
              <span class="hero-meta-item">${ICONS.calendar} March 12–14, 2027</span>
              <span class="hero-meta-item">${ICONS.mapPin} Vadodara, India</span>
            </div>
          </div>

          <div class="auth-illustration">
            <div style="font-size:12px; text-transform:uppercase; letter-spacing:0.06em; color:var(--green-200); font-weight:700;">
              Secure &amp; Trusted Portal
            </div>
            <div style="font-size:17px; font-weight:700; margin:8px 0 6px;">
              Role-Based Conference Workspace
            </div>
            <p style="margin:0; font-size:13px; color:rgba(255,255,255,0.82);">
              Sign in as <strong>Admin</strong>, <strong>Staff</strong>, <strong>Evaluator</strong>, or <strong>User (Author / Participant)</strong>.
            </p>
          </div>
        </div>

        <div class="auth-right">
          <h2 style="margin:0 0 4px; font-size:24px; color:var(--slate-900);">Sign In to PiCET 2027</h2>
          <p style="margin:0 0 20px; font-size:13.5px; color:var(--slate-500);">Enter your credentials to access your role dashboard</p>

          <form id="login-form">
            <div class="form-group">
              <label for="login-role">Select Portal Role</label>
              <select id="login-role" class="input" name="role">
                <option value="Admin" ${selectedRole === 'Admin' ? 'selected' : ''}>Admin</option>
                <option value="Staff" ${selectedRole === 'Staff' ? 'selected' : ''}>Staff</option>
                <option value="Evaluator" ${selectedRole === 'Evaluator' ? 'selected' : ''}>Evaluator</option>
                <option value="User" ${selectedRole === 'User' ? 'selected' : ''}>User (Author / Participant)</option>
              </select>
            </div>
            <div class="form-group">
              <label for="login-email">Email Address</label>
              <input id="login-email" class="input" type="email" name="email" placeholder="admin@picet.org" value="${selectedRole.toLowerCase()}@picet.org" required />
            </div>
            <div class="form-group">
              <label for="login-password">Password</label>
              <input id="login-password" class="input" type="password" name="password" placeholder="Enter your password" value="picet2027" required />
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; font-size:13px;">
              <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
                <input type="checkbox" checked /> Remember me
              </label>
              <a href="#" data-action="forgot-password" style="color:var(--green-700); font-weight:600;">Forgot Password?</a>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; padding:12px;">Sign In &rarr;</button>
          </form>

          <div class="auth-divider">OR Quick Access</div>
          <div class="role-quick-grid">
            <button type="button" class="role-quick-btn" data-action="quick-login" data-role="Admin">
              ${ICONS.shieldCheck}
              <span>Admin</span>
            </button>
            <button type="button" class="role-quick-btn" data-action="quick-login" data-role="Staff">
              ${ICONS.users}
              <span>Staff</span>
            </button>
            <button type="button" class="role-quick-btn" data-action="quick-login" data-role="Evaluator">
              ${ICONS.clipboardCheck}
              <span>Evaluator</span>
            </button>
            <button type="button" class="role-quick-btn" data-action="quick-login" data-role="User">
              ${ICONS.user}
              <span>User</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderAuthorRegisterPage() {
  return `
    <div class="auth-page">
      <div class="auth-top-bar">
        <button class="btn btn-secondary btn-sm" data-action="go-home">&larr; Back to Conference Home</button>
        <button class="btn btn-soft btn-sm" data-action="go-login">Already Registered? Login &rarr;</button>
      </div>

      <div class="card" style="width:100%; max-width:640px; padding:32px; border-radius:20px;">
        <div style="margin-bottom:20px;">
          <span class="badge badge-green">Separate Author Registration Form</span>
          <h2 style="margin:10px 0 4px; font-size:24px; color:#0f172a;">Register as Author / Participant</h2>
          <p style="margin:0; font-size:14px; color:#64748b;">Create your PiCET 2027 participant account and select your participation mode.</p>
        </div>

        <form id="register-form">
          <div class="form-grid-2">
            <div class="form-group">
              <label>Full Name *</label>
              <input class="input" type="text" name="fullName" placeholder="Enter your full name" required />
            </div>
            <div class="form-group">
              <label>Email Address *</label>
              <input class="input" type="email" name="email" placeholder="Enter your email" required />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label>Contact Number *</label>
              <input class="input" type="tel" name="contact" placeholder="Enter contact number" required />
            </div>
            <div class="form-group">
              <label>Password *</label>
              <input class="input" type="password" name="password" placeholder="Create a password" required />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label>Affiliation *</label>
              <input class="input" type="text" name="affiliation" placeholder="University / Organization" required />
            </div>
            <div class="form-group">
              <label>Attendance Mode *</label>
              <select class="input" name="attendanceMode" required>
                <option value="Offline">Offline (At Venue)</option>
                <option value="Online">Online (Virtual)</option>
              </select>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%; padding:12px; margin-top:6px;">Complete Registration &rarr;</button>
        </form>
      </div>
    </div>
  `;
}
