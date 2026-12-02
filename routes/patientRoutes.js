const express = require('express');
const auth = require('../middleware/auth');
const { getPatients, updatePatient, deletePatient } = require('../controllers/patientController');

const router = express.Router();

router.use(auth);

router.get('/', getPatients);
router.route('/:id').patch(updatePatient).put(updatePatient).delete(deletePatient);

module.exports = router;