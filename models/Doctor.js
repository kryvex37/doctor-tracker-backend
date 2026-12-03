const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      index: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      index: true,
    },
    hospital: {
      type: String,
      required: [true, 'Hospital is required'],
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified'],
      default: 'unverified',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    licenseNumber: {
      type: String,
      trim: true,
      default: '',
    },
    verificationNotes: {
      type: String,
      trim: true,
      default: '',
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
      index: true,
    },
    surgeriesCount: {
      type: Number,
      default: 0,
      min: [0, 'Surgeries count cannot be negative'],
    },
    previousWorkHistory: [
      {
        organization: { type: String, trim: true },
        role: { type: String, trim: true },
        period: { type: String, trim: true },
        notes: { type: String, trim: true },
      },
    ],
    previousWorkSummary: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

doctorSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Doctor', doctorSchema);