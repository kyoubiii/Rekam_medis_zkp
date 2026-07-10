const express = require('express');
const router = express.Router();
const { createMedicalRecord, getLocalRecords } = require('../controllers/patientController');

router.post('/record/add', createMedicalRecord);
router.get('/record/list', getLocalRecords);

module.exports = router;