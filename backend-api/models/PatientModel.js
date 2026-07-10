// models/PatientModel.js
const mongoose = require('mongoose');
const { encrypt, decrypt } = require('../utils/cryptoUtils');

const patientSchema = new mongoose.Schema({
    nik: { type: String, required: true, unique: true },
    namaLengkap: { type: String, required: true },
    // Field yang akan dienkripsi
    dataMedisRahasia: { type: String, required: true } 
}, { timestamps: true });

// Buat Model menggunakan koneksi masing-masing
const createPatientModel = (connection) => {
    return connection.model('Patient', patientSchema);
};

module.exports = { createPatientModel };