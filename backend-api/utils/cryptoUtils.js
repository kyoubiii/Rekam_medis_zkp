// utils/cryptoUtils.js
const crypto = require('crypto');
require('dotenv').config();

const IV_LENGTH = 16; 

// Fungsi mengambil kunci berdasarkan rumah sakit
function getKey(hospitalType) {
    const keyHex = hospitalType === 'RSA' ? process.env.ENCRYPTION_KEY_RSA : process.env.ENCRYPTION_KEY_RSB;
    return Buffer.from(keyHex, 'hex');
}

// Mengunci data (bisa untuk RS A atau RS B)
function encrypt(text, hospitalType) {
    const key = getKey(hospitalType);
    let iv = crypto.randomBytes(IV_LENGTH);
    let cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    
    return iv.toString('hex') + ':' + encrypted.toString('hex');
}

// Membuka data (bisa untuk RS A atau RS B)
function decrypt(text, hospitalType) {
    const key = getKey(hospitalType);
    let textParts = text.split(':');
    let iv = Buffer.from(textParts.shift(), 'hex');
    let encryptedText = Buffer.from(textParts.join(':'), 'hex');
    let decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    
    return decrypted.toString();
}

// 1. Mengubah "A01" menjadi 654849 (Untuk diinput ke ZKP)
function icdToNumber(icdCode) {
    // Hapus spasi atau titik jika ada (misal E11.9 jadi E119)
    const cleanCode = icdCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    
    // Ubah tiap karakter jadi 2 digit angka ASCII lalu gabungkan
    const numericString = cleanCode
        .split('')
        .map(char => char.charCodeAt(0))
        .join('');
        
    return parseInt(numericString); // Mengembalikan angka murni (cth: 654849)
}

// 2. Mengubah kembali 654849 menjadi "A01" (Untuk ditampilkan ke Dokter)
function numberToIcd(numericValue) {
    const str = numericValue.toString();
    let icdCode = "";
    
    // Potong tiap 2 digit, lalu ubah kembali jadi Huruf/Angka
    for (let i = 0; i < str.length; i += 2) {
        const asciiCode = parseInt(str.substring(i, i + 2));
        icdCode += String.fromCharCode(asciiCode);
    }
    
    return icdCode; // Mengembalikan string asli (cth: "A01")
}

// Fungsi tambahan untuk membuat HASH (Sidik jari digital untuk Blockchain)
// Hash ini dibuat dari data mentah agar nanti ZKP bisa mencocokkannya
function generateHash(text) {
    return '0x' + crypto.createHash('sha256').update(text).digest('hex');
}

module.exports = { encrypt, decrypt, generateHash };