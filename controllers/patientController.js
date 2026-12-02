const Patient = require('../models/Patient');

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
    const { name, condition, age, notes, doctorId } = req.body;

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (name !== undefined) patient.name = name;
    if (condition !== undefined) patient.condition = condition;
    if (age !== undefined) patient.age = age;
    if (notes !== undefined) patient.notes = notes;
    if (doctorId !== undefined) patient.doctorId = doctorId;

    const updated = await patient.save();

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

    await patient.deleteOne();

    return res.json({ message: 'Patient deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getPatients, updatePatient, deletePatient };