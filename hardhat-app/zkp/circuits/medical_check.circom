pragma circom 2.2.3;

// Menggunakan library Poseidon Hash bawaan circomlib
include "../../node_modules/circomlib/circuits/poseidon.circom";

template MedicalRecordCheck() {
    // --- INPUT PRIVAT (Rahasia: Hanya diketahui Pasien & RS Pengirim) ---
    signal input nik;
    signal input salt; // Angka acak rahasia biar hash tidak bisa di-brute-force

    // --- INPUT PUBLIK (Transparan: Bisa dibaca RS Penerima & Blockchain) ---
    signal input diseaseCode;  // Kode penyakit (Misal: 101=COVID, 202=HIV, 303=Diabetes)
    signal input labResult;    // Hasil lab (Misal: 0=Negatif, 1=Positif, atau nilai gula darah seperti 120)
    signal input expectedHash; // Hash unik dokumen yang tersimpan di Smart Contract Besu

    // --- LOGIKA UTAMA SIRKUIT ---
    
    // 1. Menggabungkan data menjadi satu kesatuan Hash
    // Kita butuh Poseidon dengan 4 input: nik, diseaseCode, labResult, salt
    component hasher = Poseidon(4);
    hasher.inputs[0] <== nik;
    hasher.inputs[1] <== diseaseCode;
    hasher.inputs[2] <== labResult;
    hasher.inputs[3] <== salt;

    // 2. Validasi Kunci
    // Memastikan bahwa data yang diklaim (diseaseCode & labResult) + data rahasia (nik) 
    // jika di-hash hasilnya SAMA PERSIS dengan hash dokumen yang sah di blockchain.
    hasher.out === expectedHash;
}

// Menentukan input mana yang boleh dilihat oleh publik (RS B)
component main {public [diseaseCode, labResult, expectedHash]} = MedicalRecordCheck();