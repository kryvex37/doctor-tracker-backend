const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const DoctorActivityLog = require('../models/DoctorActivityLog');

const sanitizeSurgeriesCount = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return Math.floor(n);
};

const sanitizeWorkHistory = (value) => {
  if (!Array.isArray(value)) return undefined;
  return value
    .map((entry) => ({
      organization: String(entry.organization || '').trim(),
      role: String(entry.role || '').trim(),
      period: String(entry.period || '').trim(),
      notes: String(entry.notes || '').trim(),
    }))
    .filter((e) => e.organization || e.role || e.period || e.notes);
};

// @desc    Create a doctor
// @route   POST /api/doctors
// @access  Private
const createDoctor = async (req, res, next) => {
  try {
    const {
      name,
      specialization,
      hospital,
      phone,
      email,
      surgeriesCount,
      previousWorkHistory,
      previousWorkSummary,
    } = req.body;

    if (!name || !specialization || !hospital || !phone || !email) {
      return res
        .status(400)
        .json({ message: 'Please provide name, specialization, hospital, phone, and email' });
    }

    const doctor = await Doctor.create({
      name,
      specialization,
      hospital,
      phone,
      email,
      surgeriesCount: sanitizeSurgeriesCount(surgeriesCount) ?? 0,
      previousWorkHistory: sanitizeWorkHistory(previousWorkHistory) ?? [],
      previousWorkSummary: String(previousWorkSummary || '').trim(),
    });

    return res.status(201).json(doctor);
  } catch (error) {
    return next(error);
  }
};

// @desc    Get doctors with search, filter, pagination
// @route   GET /api/doctors
// @access  Private
const getDoctors = async (req, res, next) => {
  try {
    const { q, specialization, hospital, startDate, endDate } = req.query;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const filter = {};

    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [
        { name: regex },
        { specialization: regex },
        { hospital: regex },
        { email: regex },
      ];
    }

    if (specialization) {
      filter.specialization = new RegExp(specialization, 'i');
    }

    if (hospital) {
      filter.hospital = new RegExp(hospital, 'i');
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const [data, total] = await Promise.all([
      Doctor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Doctor.countDocuments(filter),
    ]);

    return res.json({
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get a single doctor
// @route   GET /api/doctors/:id
// @access  Private
const getDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    return res.json(doctor);
  } catch (error) {
    return next(error);
  }
};

// @desc    Get patients under a specific doctor
// @route   GET /api/doctors/:id/patients
// @access  Private
const getDoctorPatients = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { q } = req.query;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const filter = { doctorId: id };
    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [{ name: regex }, { condition: regex }];
    }

    const [data, total] = await Promise.all([
      Patient.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Patient.countDocuments(filter),
    ]);

    return res.json({
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Add a patient under a doctor
// @route   POST /api/doctors/:id/patients
// @access  Private
const addDoctorPatient = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, condition, age, notes } = req.body;

    if (!name || !condition) {
      return res.status(400).json({ message: 'Please provide name and condition' });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const patient = await Patient.create({
      name,
      condition,
      age,
      notes,
      doctorId: id,
    });

    return res.status(201).json(patient);
  } catch (error) {
    return next(error);
  }
};

// @desc    Remove a patient belonging to a doctor
// @route   DELETE /api/doctors/:id/patients/:patientId
// @access  Private
const removeDoctorPatient = async (req, res, next) => {
  try {
    const { id, patientId } = req.params;

    const patient = await Patient.findOne({ _id: patientId, doctorId: id });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found for this doctor' });
    }

    await patient.deleteOne();

    return res.json({ message: 'Patient removed' });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update a doctor (profile + verification)
// @route   PUT/PATCH /api/doctors/:id
// @access  Private
const updateDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const prevStatus = doctor.status;

    const profileFields = ['name', 'specialization', 'hospital', 'phone', 'email', 'licenseNumber', 'verificationNotes', 'previousWorkSummary'];
    profileFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    });

    const nextSurgeries = sanitizeSurgeriesCount(req.body.surgeriesCount);
    if (nextSurgeries !== undefined) {
      doctor.surgeriesCount = nextSurgeries;
    }

    const nextWorkHistory = sanitizeWorkHistory(req.body.previousWorkHistory);
    if (nextWorkHistory !== undefined) {
      doctor.previousWorkHistory = nextWorkHistory;
    }

    if (req.body.status !== undefined) {
      doctor.status = req.body.status;
    }

    const normalizeStatus = (value) => {
      const v = String(value || '').toLowerCase();
      if (v === 'verified') return 'verified';
      if (v === 'pending' || v === 'pending review') return 'pending';
      if (v === 'unverified') return 'unverified';
      return null;
    };

    let nextStatus = null;
    if (req.body.verificationStatus !== undefined) {
      nextStatus = normalizeStatus(req.body.verificationStatus);
      if (!nextStatus) {
        return res.status(400).json({ message: 'Invalid verificationStatus' });
      }
    }

    if (nextStatus) {
      doctor.verificationStatus = nextStatus;
      doctor.isVerified = nextStatus === 'verified';
    } else if (req.body.isVerified !== undefined) {
      const bool = Boolean(req.body.isVerified);
      doctor.isVerified = bool;
      doctor.verificationStatus = bool ? 'verified' : 'unverified';
      nextStatus = doctor.verificationStatus;
    }

    if (doctor.isVerified || doctor.verificationStatus === 'verified') {
      if (!doctor.verifiedAt) doctor.verifiedAt = new Date();
    } else {
      doctor.verifiedAt = null;
    }

    const updated = await doctor.save();

    if (
      (updated.status === 'inactive' || updated.status === 'suspended') &&
      updated.status !== prevStatus
    ) {
      try {
        await DoctorActivityLog.create({
          action: 'inactive',
          entityType: 'doctor',
          entityId: updated._id,
          name: updated.name,
          occurredAt: new Date(),
        });
      } catch {
        /* logging must never break the update */
      }
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a doctor (and their assigned patients)
// @route   DELETE /api/doctors/:id
// @access  Private
const deleteDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    await Patient.deleteMany({ doctorId: id });
    await doctor.deleteOne();

    try {
      await DoctorActivityLog.create({
        action: 'deleted',
        entityType: 'doctor',
        entityId: id,
        name: doctor.name,
        occurredAt: new Date(),
      });
    } catch {
      /* logging must never break the delete */
    }

    return res.json({ message: 'Doctor removed' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getDoctor,
  getDoctorPatients,
  addDoctorPatient,
  removeDoctorPatient,
  updateDoctor,
  deleteDoctor,
};