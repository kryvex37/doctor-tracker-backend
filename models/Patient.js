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
  },
  { timestamps: true }
);

patientSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Patient', patientSchema);