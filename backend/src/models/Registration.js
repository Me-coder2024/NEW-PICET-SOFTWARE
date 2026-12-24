const mongoose = require('mongoose');
const { TRACKS, CATEGORIES, FILE_FIELDS } = require('../constants');

// Case-insensitive collation matching MySQL utf8mb4_unicode_ci uniqueness
const CI_COLLATION = { locale: 'en', strength: 2 };

const authorSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, maxlength: 100, trim: true },
    lastName: { type: String, required: true, maxlength: 100, trim: true },
    email: { type: String, required: true, maxlength: 254, trim: true, lowercase: true },
    orcid: { type: String, default: null, maxlength: 19 },
    isSubmitting: { type: Boolean, default: false },
    position: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const fileSchema = new mongoose.Schema(
  {
    fileType: {
      type: String,
      required: true,
      enum: Object.values(FILE_FIELDS).map((f) => f.fileType),
    },
    originalName: { type: String, required: true, maxlength: 255 },
    storedPath: { type: String, required: true, maxlength: 500 },
    mimeType: { type: String, required: true, maxlength: 150 },
    sizeBytes: { type: Number, required: true, min: 0 },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    paperId: { type: String, required: true, maxlength: 50, trim: true },
    paperTitle: { type: String, required: true, maxlength: 300, trim: true },
    track: { type: String, required: true, enum: TRACKS },
    abstract: { type: String, required: true },
    category: { type: String, required: true, enum: CATEGORIES },
    idDriveLink: { type: String, default: null, maxlength: 500 },
    transactionId: { type: String, required: true, maxlength: 100, trim: true },
    confirmed: {
      type: Boolean,
      required: true,
      validate: {
        validator: (value) => value === true,
        message: 'Registration confirmation is required.',
      },
    },
    authors: { type: [authorSchema], default: [] },
    files: { type: [fileSchema], default: [] },
  },
  {
    collection: 'registrations',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

registrationSchema.index({ paperId: 1 }, { unique: true, collation: CI_COLLATION });
registrationSchema.index({ transactionId: 1 }, { unique: true, collation: CI_COLLATION });

const Registration = mongoose.model('Registration', registrationSchema);

module.exports = { Registration, CI_COLLATION };
