const mongoose = require('mongoose');

const patientActivityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['joined', 'inactive', 'deleted'],
      required: true,
      index: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      index: true,
    },
    patientName: {
      type: String,
      trim: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      index: true,
    },
    occurredAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

patientActivityLogSchema.index({ occurredAt: -1 });

module.exports = mongoose.model('PatientActivityLog', patientActivityLogSchema);