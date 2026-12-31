const nodemailer = require('nodemailer');
const config = require('./config');

let cachedTransporter = null;
let cachedPass = '';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTransporter() {
  if (!config.smtpUser || !config.smtpPass) return null;
  if (!cachedTransporter || cachedPass !== config.smtpPass) {
    cachedPass = config.smtpPass;
    cachedTransporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpPort === 465,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass,
      },
    });
  }
  return cachedTransporter;
}

/**
 * Sends a role assignment email when Admin creates a Staff or Evaluator account.
 * Never throws: returns { sent: true, messageId } or { sent: false, reason }.
 */
async function sendRoleAssignmentEmail({ name, email, role, password }) {
  if (role !== 'Evaluator' && role !== 'Staff') {
    return { sent: false, skipped: true, reason: 'Email notifications are sent for Evaluator and Staff accounts.' };
  }

  const transporter = getTransporter();
  if (!transporter) {
    return {
      sent: false,
      reason: 'SMTP_PASS is not configured in backend/.env. Add a Gmail App Password for 09pavan.k@gmail.com.',
    };
  }

  const portalUrl = `${config.portalBaseUrl}/${role.toLowerCase()}`;
  const subject = `PiCET 2027 – You have been assigned as ${role}`;

  const text = [
    `Hello ${name},`,
    '',
    `You have been assigned as a ${role} for PiCET 2027 (9th Parul University International Conference on Engineering and Technology).`,
    '',
    `Your portal login details:`,
    `Portal URL: ${portalUrl}`,
    `Email:      ${email}`,
    `Password:   ${password}`,
    '',
    `Note: Once your email and password are set, they cannot be changed again. Please keep these credentials secure.`,
    '',
    `Regards,`,
    `PiCET 2027 Organizing Committee`,
  ].join('\n');

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #d1e7d5; border-radius: 12px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #166534, #15803d); color: #ffffff; padding: 22px 26px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.9;">PiCET 2027 Conference Portal</div>
        <h2 style="margin: 6px 0 0; font-size: 20px;">You have been assigned as ${escapeHtml(role)}</h2>
      </div>
      <div style="padding: 24px 26px; color: #1e293b; font-size: 14.5px; line-height: 1.6;">
        <p style="margin: 0 0 12px;">Hello <strong>${escapeHtml(name)}</strong>,</p>
        <p style="margin: 0 0 18px;">
          You have been assigned as <strong>${escapeHtml(role)}</strong> for
          <strong>PiCET 2027</strong> (9th Parul University International Conference on Engineering and Technology).
        </p>
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 16px 18px; margin-bottom: 18px;">
          <div style="font-size: 12.5px; font-weight: 700; color: #166534; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
            Your Login Credentials
          </div>
          <p style="margin: 4px 0;"><strong>Portal URL:</strong> <a href="${escapeHtml(portalUrl)}" style="color: #15803d;">${escapeHtml(portalUrl)}</a></p>
          <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p style="margin: 4px 0;"><strong>Password:</strong> <code style="background: #dcfce7; padding: 2px 6px; border-radius: 4px; color: #14532d;">${escapeHtml(password)}</code></p>
        </div>
        <p style="margin: 0 0 18px; font-size: 13px; color: #475569;">
          <strong>Important:</strong> Once your email and password are set, they cannot be changed again. Please keep this email safe.
        </p>
        <p style="margin: 0;">Regards,<br /><strong>PiCET 2027 Organizing Committee</strong></p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: `PiCET 2027 <${config.smtpFrom}>`,
      to: email,
      subject,
      text,
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[MAIL ERROR]', err.message);
    return {
      sent: false,
      reason: `Could not send email via SMTP (${err.code || 'error'}). Verify SMTP_USER and Gmail App Password in backend/.env.`,
    };
  }
}

module.exports = { sendRoleAssignmentEmail };
