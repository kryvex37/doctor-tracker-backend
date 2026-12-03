const express = require('express');
const auth = require('../middleware/auth');
const {
  createDoctor,
  getDoctors,
  getDoctor,
  getDoctorPatients,
  addDoctorPatient,
  removeDoctorPatient,
  updateDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');

const router = express.Router();

router.use(auth);

router.route('/').post(createDoctor).get(getDoctors);
router.route('/:id').get(getDoctor).put(updateDoctor).patch(updateDoctor).delete(deleteDoctor);
router.route('/:id/patients').get(getDoctorPatients).post(addDoctorPatient);
router.route('/:id/patients/:patientId').delete(removeDoctorPatient);

module.exports = router;