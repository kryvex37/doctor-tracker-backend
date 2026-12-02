const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

// @desc    Create a doctor
// @route   POST /api/doctors
// @access  Private
const createDoctor = async (req, res, next) => {
  try {
    const { name, specialization, hospital, phone, email } = req.body;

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

module.exports = {
  createDoctor,
  getDoctors,
  getDoctorPatients,
  addDoctorPatient,
  removeDoctorPatient,
};