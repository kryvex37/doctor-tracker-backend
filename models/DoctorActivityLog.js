const mongoose = require('mongoose');

const doctorActivityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['joined', 'left', 'deleted', 'inactive'],
      required: true,
      index: true,
    },
    entityType: {
      type: String,
      enum: ['doctor'],
      default: 'doctor',
      index: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      index: true,
    },
    name: {
      type: String,
      trim: true,
    },
    occurredAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

doctorActivityLogSchema.index({ occurredAt: -1 });

module.exports = mongoose.model('DoctorActivityLog', doctorActivityLogSchema);