const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("MedicalRecordModule", (m) => {
  // 1. Panggil nama kontrak aslinya bawaan SnarkJS yaitu Groth16Verifier
  const verifier = m.contract("Groth16Verifier");

  // 2. Deploy Smart Contract Utama (MedicalRecordRegistry)
  const medicalRegistry = m.contract("MedicalRecordRegistry", [verifier]);

  return { verifier, medicalRegistry };
});