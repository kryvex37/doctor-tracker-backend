const express = require('express');
const auth = require('../middleware/auth');
const {
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
  addPrescription,
  deletePrescription,
} = require('../controllers/patientController');

const router = express.Router();

router.use(auth);

router.get('/', getPatients);
router.get('/:id', getPatient);
router.route('/:id').patch(updatePatient).put(updatePatient).delete(deletePatient);
router.route('/:id/prescriptions').post(addPrescription);
router.route('/:id/prescriptions/:prescriptionId').delete(deletePrescription);

module.exports = router;