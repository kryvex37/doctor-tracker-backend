const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const PatientActivityLog = require('../models/PatientActivityLog');
const DoctorActivityLog = require('../models/DoctorActivityLog');

const toDateKey = (date) => date.toISOString().slice(0, 10);

const buildSeries = (range, map, valueKey) => {
  const out = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = range - 1; i >= 0; i -= 1) {
    const dt = new Date(today);
    dt.setUTCDate(today.getUTCDate() - i);
    const key = toDateKey(dt);
    out.push({ date: key, [valueKey]: map.get(key) || 0 });
  }
  return out;
};

const sumSeries = (series, valueKey) =>
  series.reduce((acc, d) => acc + (Number(d[valueKey]) || 0), 0);

// @desc    Dashboard statistics via aggregation
// @route   GET /api/dashboard/stats?range=7|30
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const range = Number(req.query.range) === 7 ? 7 : 30;

    const [
      totalDoctors,
      totalPatients,
      patientsPerDoctor,
      doctorJoinedRows,
      doctorLeftRows,
      patientJoinedRows,
      patientLeftRows,
    ] = await Promise.all([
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
      Doctor.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      DoctorActivityLog.aggregate([
        { $match: { action: { $in: ['left', 'deleted', 'inactive'] } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$occurredAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      Patient.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      PatientActivityLog.aggregate([
        { $match: { action: { $in: ['deleted', 'inactive'] } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$occurredAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const doctorJoinedMap = new Map(doctorJoinedRows.map((r) => [r._id, r.count]));
    const doctorLeftMap = new Map(doctorLeftRows.map((r) => [r._id, r.count]));
    const patientJoinedMap = new Map(patientJoinedRows.map((r) => [r._id, r.count]));
    const patientLeftMap = new Map(patientLeftRows.map((r) => [r._id, r.count]));

    const doctorsJoined = buildSeries(range, doctorJoinedMap, 'count');
    const doctorsLeft = buildSeries(range, doctorLeftMap, 'count');
    const patientsJoined = buildSeries(range, patientJoinedMap, 'count');
    const patientsLeft = buildSeries(range, patientLeftMap, 'count');

    // Backward-compatible aliases
    const dateStats = patientsJoined
      .map((d) => ({ date: d.date, patientCount: d.count }))
      .reverse();
    const exitStats = patientsLeft
      .map((d) => ({ date: d.date, exitCount: d.count }))
      .reverse();

    return res.json({
      range,
      totalDoctors,
      totalPatients,
      patientsPerDoctor,
      dateStats,
      exitStats,
      doctorsJoined,
      doctorsLeft,
      patientsJoined,
      patientsLeft,
      totals: {
        doctorsJoined: sumSeries(doctorsJoined, 'count'),
        doctorsLeft: sumSeries(doctorsLeft, 'count'),
        patientsJoined: sumSeries(patientsJoined, 'count'),
        patientsLeft: sumSeries(patientsLeft, 'count'),
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getStats };