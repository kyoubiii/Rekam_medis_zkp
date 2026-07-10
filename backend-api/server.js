require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const snarkjs = require('snarkjs');
const { buildPoseidon } = require('circomlibjs');
const fs = require('fs');
const path = require('path');
// ==========================================
// KONEKSI & ROUTER MONGODB (TAHAP 2) - FIXED VERSION
// ==========================================
require('./config/db'); 
const patientRoutes = require('./routes/api'); 
const { decrypt } = require('./utils/cryptoUtils');

// 1. Ambil koneksi database. Kita beri proteksi fallback (|| rsaConnection) 
// supaya jika rsbConnection belum di-export di db.js, backend TIDAK MELEDAK.
const dbConfig = require('./config/db');
const rsaConnection = dbConfig.rsaConnection;
const rsbConnection = dbConfig.rsbConnection || dbConfig.rsaConnection; 

const { createPatientModel } = require('./models/PatientModel');

// 2. Deklarasikan secara GLOBAL agar bisa dibaca oleh semua endpoint di bawahnya
const PatientRSA = createPatientModel(rsaConnection);
const PatientRSB = createPatientModel(rsbConnection); 

// KITA TES LOGNYA: Jalankan ini untuk memastikan kedua variabel sudah lahir di memori
console.log("[DATABASE] Model PatientRSA terdefinisi:", !!PatientRSA);
console.log("[DATABASE] Model PatientRSB terdefinisi:", !!PatientRSB);


const app = express();
app.use(cors());
app.use(express.json());

// Daftarkan endpoint input/list dari Tahap 2
app.use('/api', patientRoutes);

// ==========================================
// HELPER: MENGUBAH TEKS BEBAS JADI ANGKA BIGINT (ANTI OVERFLOW 500)
// ==========================================
function stringToNumber(text) {
    if (!text) return BigInt(0);
    // Hapus spasi/karakter aneh, lalu paksa jadi HURUF BESAR
    const cleanText = text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    // Ubah tiap huruf jadi kode angka ASCII lalu gabungkan
    const numericString = cleanText
        .split('')
        .map(char => char.charCodeAt(0))
        .join('');
    
    // WAJIB menggunakan BigInt agar angka sepanjang apapun tidak menjadi Float/Infinity!
    return BigInt(numericString); 
}

// ==========================================
// SETUP BLOCKCHAIN & SMART CONTRACT
// ==========================================
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contractArtifact = JSON.parse(fs.readFileSync(path.join(__dirname, 'keys', 'MedicalRecordRegistry.json'), 'utf8'));
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, contractArtifact.abi, wallet);

// ==========================================
// ENDPOINT: GENERATE ZKP PROOF DENGAN KUERI SPESIFIK
// ==========================================
app.post('/api/verify-zkp', async (req, res) => {
    try {
        const { recordId, queryDisease } = req.body; 

        // 1. Cari berdasarkan nik ATAU nikes di DB secara fleksibel
        let patientDataDB = await PatientRSA.findOne({ $or: [{ nik: recordId }, { nikes: recordId }] });
        let asalRS = 'RSA';

        if (!patientDataDB) {
            patientDataDB = await PatientRSB.findOne({ $or: [{ nik: recordId }, { nikes: recordId }] });
            asalRS = 'RSB';
        }

        if (!patientDataDB) {
            return res.status(404).json({ error: "ID Anonim tidak ditemukan di database manapun." });
        }

        // 2. Amankan pembacaan field data medis (antisipasi perbedaan nama field di Tahap 2 kamu)
        const encryptedData = patientDataDB.dataMedisRahasia || patientDataDB.dataMedisMentah;
        if (!encryptedData) {
            return res.status(500).json({ error: "Data medis terenkripsi tidak ditemukan di field DB. Cek nama field di schema Anda." });
        }

        // Coba dekrip, kalau gagal (karena data plain), langsung parse JSON
        let rawData;
        try {
            const decryptedString = decrypt(encryptedData, asalRS);
            rawData = JSON.parse(decryptedString);
        } catch (e) {
            rawData = typeof encryptedData === 'object' ? encryptedData : JSON.parse(encryptedData);
        }

        // 3. Logika Selective Disclosure Kueri Tanya-Jawab
        const actualDisease = rawData.diseaseCode.toUpperCase().replace(/\s+/g, '');
        const askedDisease = queryDisease.toUpperCase().replace(/\s+/g, '');

        if (actualDisease !== askedDisease) {
            return res.status(400).json({ 
                error: `Pasien dengan ID tersebut TIDAK MEMILIKI riwayat tindakan '${queryDisease}'.` 
            });
        }

        // 4. Hitung Poseidon Hash menggunakan BigInt murni
        const numericDiseaseCode = stringToNumber(actualDisease);
        const poseidon = await buildPoseidon();
        
        const hashBytes = poseidon([
            stringToNumber(recordId), 
            numericDiseaseCode, 
            BigInt(rawData.labResult), 
            BigInt(rawData.salt)
        ]);
        const expectedHash = poseidon.F.toString(hashBytes);

        // Pasang input sirkuit dalam tipe BigInt
        const inputSirkuit = {
            nik: stringToNumber(recordId), 
            diseaseCode: numericDiseaseCode,
            labResult: BigInt(rawData.labResult),
            salt: BigInt(rawData.salt),
            expectedHash: expectedHash
        };

        // Generate Proof Matematika ZKP
        const { proof, publicSignals } = await snarkjs.groth16.fullProve(
            inputSirkuit, 
            path.join(__dirname, 'keys', 'medical_check.wasm'),
            path.join(__dirname, 'keys', 'medical_check_final.zkey')
        );

        const a = [proof.pi_a[0], proof.pi_a[1]];
        const b = [[proof.pi_b[0][1], proof.pi_b[0][0]], [proof.pi_b[1][1], proof.pi_b[1][0]]];
        const c = [proof.pi_c[0], proof.pi_c[1]];
        const input = publicSignals;

        const backendNetwork = await provider.getNetwork();
        console.log("=== DEBUG BACKEND NETWORK ===");
        console.log("Alamat Kontrak di BE:", contract.target || contract.address);
        console.log("Konek ke Chain ID:", backendNetwork.chainId.toString());
        console.log("Mengecek ID Pasien:", recordId);
        console.log("=================================");
        // 5. Kirim bukti ke Kontrak Pintar Besu
        const tx = await contract.verifyMedicalProof(recordId, a, b, c, input);
        const receipt = await tx.wait();

        res.json({
            message: `Verifikasi ZKP Sukses! Pasien TERBUKTI pernah mengalami tindakan: ${queryDisease.toUpperCase()}`,
            txHash: receipt.hash
        });
    } catch (error) {
        console.error("Crash di verify-zkp:", error);
        res.status(500).json({ error: "Gagal memproses ZKP: " + error.message });
    }
});

// Jalankan Server di Port 3001
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 API Hybrid Backend berjalan di http://localhost:${PORT}`);
});