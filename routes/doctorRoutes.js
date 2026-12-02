const express = require('express');
const auth = require('../middleware/auth');
const {
  createDoctor,
  getDoctors,
  getDoctorPatients,
  addDoctorPatient,
  removeDoctorPatient,
} = require('../controllers/doctorController');

const router = express.Router();

router.use(auth);

router.route('/').post(createDoctor).get(getDoctors);
router.route('/:id/patients').get(getDoctorPatients).post(addDoctorPatient);
router.route('/:id/patients/:patientId').delete(removeDoctorPatient);

module.exports = router;