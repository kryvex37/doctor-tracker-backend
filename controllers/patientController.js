const Patient = require('../models/Patient');
const PatientActivityLog = require('../models/PatientActivityLog');

// @desc    Get all patients with search, filter, pagination
// @route   GET /api/patients
// @access  Private
const getPatients = async (req, res, next) => {
  try {
    const { q, condition, doctorId, startDate, endDate } = req.query;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const filter = {};

    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [{ name: regex }, { condition: regex }];
    }

    if (condition) {
      filter.condition = new RegExp(condition, 'i');
    }

    if (doctorId) {
      filter.doctorId = doctorId;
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
      Patient.find(filter)
        .populate('doctorId', 'name specialization hospital')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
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

// @desc    Update a patient
// @route   PATCH/PUT /api/patients/:id
// @access  Private
const updatePatient = async (req, res, next) => {
  try {
    const { name, condition, age, notes, doctorId, status } = req.body;

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const prevStatus = patient.status;

    if (name !== undefined) patient.name = name;
    if (condition !== undefined) patient.condition = condition;
    if (age !== undefined) patient.age = age;
    if (notes !== undefined) patient.notes = notes;
    if (doctorId !== undefined) patient.doctorId = doctorId;
    if (status !== undefined) patient.status = status;

    const updated = await patient.save();

    if (
      (updated.status === 'inactive' || updated.status === 'discharged') &&
      updated.status !== prevStatus
    ) {
      try {
        await PatientActivityLog.create({
          action: 'inactive',
          patientId: updated._id,
          patientName: updated.name,
          doctorId: updated.doctorId,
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

// @desc    Delete a patient
// @route   DELETE /api/patients/:id
// @access  Private
const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const snapshot = {
      patientId: patient._id,
      patientName: patient.name,
      doctorId: patient.doctorId,
    };

    await patient.deleteOne();

    try {
      await PatientActivityLog.create({
        action: 'deleted',
        ...snapshot,
        occurredAt: new Date(),
      });
    } catch {
      /* logging must never break the delete */
    }

    return res.json({ message: 'Patient deleted' });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get a single patient (populated doctor + prescriptions)
// @route   GET /api/patients/:id
// @access  Private
const getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      'doctorId',
      'name specialization hospital email'
    );
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    return res.json(patient);
  } catch (error) {
    return next(error);
  }
};

// @desc    Add a prescription to a patient
// @route   POST /api/patients/:id/prescriptions
// @access  Private
const addPrescription = async (req, res, next) => {
  try {
    const { medication, dosage, frequency, duration, notes, prescribedBy } = req.body;
    if (!medication) {
      return res.status(400).json({ message: 'Medication is required' });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    patient.prescriptions.push({
      medication,
      dosage,
      frequency,
      duration,
      notes,
      prescribedBy,
      createdAt: new Date(),
    });
    await patient.save();

    return res.status(201).json(patient.prescriptions[patient.prescriptions.length - 1]);
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a prescription from a patient
// @route   DELETE /api/patients/:id/prescriptions/:prescriptionId
// @access  Private
const deletePrescription = async (req, res, next) => {
  try {
    const { id, prescriptionId } = req.params;

    const patient = await Patient.findById(id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const index = patient.prescriptions.findIndex(
      (p) => String(p._id) === String(prescriptionId)
    );
    if (index === -1) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    patient.prescriptions.splice(index, 1);
    await patient.save();

    return res.json({ message: 'Prescription removed' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
  addPrescription,
  deletePrescription,
};