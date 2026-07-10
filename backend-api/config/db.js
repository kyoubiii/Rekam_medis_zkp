// config/db.js
const mongoose = require('mongoose');
require('dotenv').config();

// Koneksi ke RS A
const rsaConnection = mongoose.createConnection(process.env.MONGO_URI_RSA);

rsaConnection.on('connected', () => {
    console.log('✅ Berhasil terhubung ke Database RS A (MongoDB Port 27017)');
});

// Koneksi ke RS B
const rsbConnection = mongoose.createConnection(process.env.MONGO_URI_RSB);

rsbConnection.on('connected', () => {
    console.log('✅ Berhasil terhubung ke Database RS B (MongoDB Port 27018)');
});

module.exports = { rsaConnection, rsbConnection };