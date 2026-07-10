// controllers/patientController.js
const { rsaConnection, rsbConnection } = require('../config/db');
const { createPatientModel } = require('../models/PatientModel');
const { encrypt, decrypt } = require('../utils/cryptoUtils'); // generateHash dihapus karena gak kepake
const { buildPoseidon } = require('circomlibjs'); // TAMBAHKAN INI UNTUK ZKP

// GANTI FUNGSI INI TOTAL DI patientController.js
// Helper untuk konversi string ke BigInt (Wajib 100% KEMBAR dengan server.js)
function stringToNumber(text) {
    if (!text) return BigInt(0);
    // Hapus spasi/karakter aneh, lalu paksa jadi HURUF BESAR
    const cleanText = text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    // Ubah tiap huruf jadi kode angka ASCII lalu gabungkan
    const numericString = cleanText
        .split('')
        .map(char => char.charCodeAt(0))
        .join('');
    
    return BigInt(numericString); 
}

// Daftarkan model ke masing-masing koneksi database
const PatientRSA = createPatientModel(rsaConnection);
const PatientRSB = createPatientModel(rsbConnection);

// 1. ENDPOINT: INPUT REKAM MEDIS BARU
const createMedicalRecord = async (req, res) => {
    try {
        const { nikes, namaLengkap, dataMedisMentah, hospitalType } = req.body; 

        if (!['RSA', 'RSB'].includes(hospitalType)) {
            return res.status(400).json({ message: 'Rumah sakit tidak valid' });
        }

        // Enkripsi Lokal (Off-chain)
        const encryptedData = encrypt(dataMedisMentah, hospitalType);

        // ==========================================
        // ROMBAK ZKP: MENGGUNAKAN POSEIDON HASH
        // ==========================================
        const rawData = typeof dataMedisMentah === 'string' ? JSON.parse(dataMedisMentah) : dataMedisMentah;
        
        // Sesuaikan nama field penyakit (support 'diseaseCode' atau 'diseaseName')
        const diseaseField = rawData.diseaseCode || rawData.diseaseName || '';
        const actualDisease = diseaseField.toUpperCase().replace(/\s+/g, '');
        const numericDiseaseCode = stringToNumber(actualDisease);

        const poseidon = await buildPoseidon();
        
        // URUTAN INI HARUS 100% SAMA DENGAN DI server.js (verify-zkp)
        const hashBytes = poseidon([
            stringToNumber(nikes),       // ID Pasien / Anonymous ID
            numericDiseaseCode,          // Kode Penyakit
            BigInt(rawData.labResult),   // Hasil Lab
            BigInt(rawData.salt)         // Salt Kriptografi
        ]);

        // Jadikan String Desimal murni
        const recordHash = poseidon.F.toString(hashBytes);
        // ==========================================

        const PatientModel = hospitalType === 'RSA' ? PatientRSA : PatientRSB;

        const newPatient = new PatientModel({
            nik: nikes,
            namaLengkap: namaLengkap,
            dataMedisRahasia: encryptedData
        });
        await newPatient.save();

        res.status(201).json({
            message: `Data berhasil dienkripsi dan disimpan di DB ${hospitalType}`,
            patient: { nikes, namaLengkap },
            blockchainTarget: {
                hash: recordHash, // SEKARANG MENGIRIM POSEIDON HASH!
                metadata: `Rekam Medis Pasien ${namaLengkap} via ${hospitalType}`
            }
        });

    } catch (error) {
        console.error("Gagal saat membuat Poseidon Hash/Simpan Data:", error);
        res.status(500).json({ error: error.message });
    }
};

// 2. ENDPOINT: LIHAT REKAM MEDIS LOKAL
const getLocalRecords = async (req, res) => {
    try {
        const { hospitalType } = req.query; 
        const PatientModel = hospitalType === 'RSA' ? PatientRSA : PatientRSB;

        const patients = await PatientModel.find();
        
        const decryptedPatients = patients.map(p => {
            return {
                nik: p.nik,
                namaLengkap: p.namaLengkap,
                dataMedisDecrypted: decrypt(p.dataMedisRahasia, hospitalType),
                createdAt: p.createdAt
            };
        });

        res.status(200).json(decryptedPatients);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { createMedicalRecord, getLocalRecords };