const mongoose = require('mongoose');

const PORTAL_ROLES = ['Admin', 'Staff', 'Evaluator'];

const portalUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 120, trim: true },
    email: { type: String, required: true, maxlength: 254, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, enum: PORTAL_ROLES },
    contact: { type: String, default: '', maxlength: 40, trim: true },
    affiliation: { type: String, default: '', maxlength: 200, trim: true },
    active: { type: Boolean, default: true },
  },
  {
    collection: 'portal_users',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

portalUserSchema.index({ email: 1 }, { unique: true });

const PortalUser = mongoose.model('PortalUser', portalUserSchema);

module.exports = { PortalUser, PORTAL_ROLES };
