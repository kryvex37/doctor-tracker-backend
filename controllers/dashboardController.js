const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

// @desc    Dashboard statistics via aggregation
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const [totalDoctors, totalPatients, patientsPerDoctor, dateStats] = await Promise.all([
      Doctor.countDocuments(),
      Patient.countDocuments(),
      Patient.aggregate([
        {
          $group: {
            _id: '$doctorId',
            patientCount: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: 'doctors',
            localField: '_id',
            foreignField: '_id',
            as: 'doctor',
          },
        },
        { $unwind: '$doctor' },
        {
          $project: {
            _id: 0,
            doctorId: '$_id',
            doctorName: '$doctor.name',
            specialization: '$doctor.specialization',
            hospital: '$doctor.hospital',
            patientCount: 1,
          },
        },
        { $sort: { patientCount: -1 } },
      ]),
      Patient.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            patientCount: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        {
          $project: {
            _id: 0,
            date: '$_id',
            patientCount: 1,
          },
        },
      ]),
    ]);

    return res.json({
      totalDoctors,
      totalPatients,
      patientsPerDoctor,
      dateStats,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getStats };