const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      index: true,
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      trim: true,
      index: true,
    },
    age: {
      type: Number,
      min: [0, 'Age cannot be negative'],
    },
    notes: {
      type: String,
      trim: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'discharged'],
      default: 'active',
      index: true,
    },
    prescriptions: [
      {
        medication: { type: String, trim: true },
        dosage: { type: String, trim: true },
        frequency: { type: String, trim: true },
        duration: { type: String, trim: true },
        notes: { type: String, trim: true },
        prescribedBy: { type: String, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

patientSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Patient', patientSchema);