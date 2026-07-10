// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Interface untuk memanggil fungsi verifikasi di Verifier.sol
interface IVerifier {
    function verifyProof(
        uint[2] calldata a,
        uint[2][2] calldata b,
        uint[2] calldata c,
        uint[3] calldata input // Angka 3 karena kita punya 3 public input di Circom
    ) external view returns (bool r);
}

contract MedicalRecordRegistry {
    address public verifierAddress;
    address public admin;

    // Struktur untuk menyimpan metadata rekam medis yang di-hash
    struct Record {
        uint256 expectedHash;
        address registeredByHospital;
        uint256 timestamp;
        bool isValid;
    }

    // Mapping dari ID Rekam Medis (misal UUID diubah ke bytes32 atau string) ke data Record
    mapping(string => Record) public medicalRecords;

    // Event untuk log di blockchain
    event RecordRegistered(string recordId, uint256 expectedHash, address hospital);
    event ProofVerified(string recordId, address verifier, bool success);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Hanya admin yang boleh mengeksekusi");
        _;
    }

    constructor(address _verifierAddress) {
        admin = msg.sender;
        verifierAddress = _verifierAddress; // Alamat kontrak Verifier.sol setelah di-deploy
    }

    // 1. FUNGSI UNTUK RUMAH SAKIT A: Mendaftarkan Hash Rekam Medis Pasien
    function registerRecord(string memory _recordId, uint256 _expectedHash) public {
        require(!medicalRecords[_recordId].isValid, "ID Rekam medis sudah terdaftar");
        
        medicalRecords[_recordId] = Record({
            expectedHash: _expectedHash,
            registeredByHospital: msg.sender,
            timestamp: block.timestamp,
            isValid: true
        });

        emit RecordRegistered(_recordId, _expectedHash, msg.sender);
    }

    // 2. FUNGSI UNTUK RUMAH SAKIT B: Memverifikasi Bukti ZKP Tanpa Melihat Data Utuh
    function verifyMedicalProof(
        string memory _recordId,
        uint[2] calldata a,
        uint[2][2] calldata b,
        uint[2] calldata c,
        uint[3] calldata input // input[0]=diseaseCode, input[1]=labResult, input[2]=expectedHash
    ) public returns (bool) {
        // Pastikan record-nya emang ada di blockchain
        require(medicalRecords[_recordId].isValid, "Rekam medis tidak ditemukan");
        
        // Validasi silang: Pastikan expectedHash yang dikirim di Proof SAMA dengan yang tersimpan di blockchain
        require(medicalRecords[_recordId].expectedHash == input[2], "Hash bukti tidak cocok dengan data blockchain!");

        // Panggil kontrak Verifier.sol untuk melakukan pengecekan matematika ZKP
        bool success = IVerifier(verifierAddress).verifyProof(a, b, c, input);
        
        emit ProofVerified(_recordId, msg.sender, success);
        return success;
    }
}