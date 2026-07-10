// src/views/PortalDokterRSB.jsx
import React, { useState } from "react";
import {
  Search,
  ShieldAlert,
  Activity,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export default function PortalDokterRSB() {
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [zkpStatus, setZkpStatus] = useState("idle"); // idle, scanning, result
  const [zkpResult, setZkpResult] = useState(null);

  // Ditambahkan properti recordId agar sinkron dengan Backend Node.js
  const patients = [
    { name: "Asep", age: 42, wallet: "0x71C...3b", recordId: "RM-001" },
    { name: "Ujang", age: 35, wallet: "0xf39...22", recordId: "RM-002" },
  ];

  const handleZkpQuery = async (e) => {
    e.preventDefault();
    if (!searchQuery || !selectedPatient) return;

    setZkpStatus("scanning");

    try {
      // Menembak API Backend untuk Generate & Verifikasi ZKP
      const response = await fetch("http://localhost:3001/api/verify-zkp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ recordId: selectedPatient.recordId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal verifikasi ZKP");
      }

      // Mengecek apakah kode penyakit yang dicari dokter sesuai dengan bukti dari Blockchain
      // Ingat: Backend mengembalikan diseaseCode_terbukti (contoh: 101 atau 202)
      const isMatch = data.diseaseCode_terbukti.toString() === searchQuery.trim();

      if (isMatch) {
        setZkpResult({
          found: true,
          message: `TERKONFIRMASI: Pasien valid memiliki rekam medis dengan kode "${searchQuery}". (Hasil Lab Terenkripsi: ${data.labResult_terbukti})`,
          txHash: data.txHash
        });
      } else {
        setZkpResult({
          found: false,
          message: `TIDAK COCOK: Bukti ZKP di Blockchain tidak memvalidasi pasien ini untuk kode "${searchQuery}".`,
          txHash: data.txHash
        });
      }
      setZkpStatus("result");

    } catch (error) {
      console.error(error);
      setZkpResult({
        found: false,
        message: `SISTEM ERROR: ${error.message}`,
        txHash: null
      });
      setZkpStatus("result");
    }
  };

  const formatHash = (hash) => {
    if (!hash) return "";
    return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
  };

  return (
    <div className="grid-2">
      {/* Kolom Kiri: Pilih Pasien */}
      <div className="card">
        <h3>
          <Activity
            size={20}
            style={{ verticalAlign: "middle", marginRight: "0.5rem", color: "var(--medical-teal)" }}
          />{" "}
          Pasien di Ruang Tindakan / UGD
        </h3>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          Klik nama pasien yang membutuhkan verifikasi predikat medis mendesak.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {patients.map((p, idx) => (
            <div
              key={idx}
              onClick={() => {
                setSelectedPatient(p);
                setZkpStatus("idle");
              }}
              style={{
                padding: "1rem",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: selectedPatient?.recordId === p.recordId ? "var(--medical-teal)" : "var(--border-color)",
                background: selectedPatient?.recordId === p.recordId ? "rgba(15, 164, 156, 0.05)" : "transparent",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                <strong>{p.name}</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{p.age} Tahun</span>
              </div>
              <p style={{ fontSize: "0.75rem", color: "#94a3b8", fontFamily: "monospace" }}>
                ID: {p.recordId} | Wallet: {p.wallet}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Kolom Kanan: ZKP Cryptographic Search Dashboard */}
      <div className="card">
        <h3>
          <ShieldAlert
            size={20}
            style={{ verticalAlign: "middle", marginRight: "0.5rem", color: "var(--medical-teal)" }}
          />{" "}
          Panel Riwayat Medis Terkunci (ZKP Layer)
        </h3>

        {!selectedPatient ? (
          <p style={{ color: "var(--text-muted)", marginTop: "2rem", textAlign: "center" }}>
            Silakan pilih pasien di sebelah kiri terlebih dahulu untuk membuka sirkuit kueri biner.
          </p>
        ) : (
          <div style={{ marginTop: "1rem" }}>
            <div
              style={{
                background: "#f8fafc",
                padding: "0.75rem",
                borderRadius: "8px",
                marginBottom: "1.5rem",
                borderLeft: "4px solid var(--warning-amber)",
              }}
            >
              <p style={{ fontSize: "0.85rem" }}>
                🔒 Mode Privasi Penuh Aktif untuk Pasien: <strong>{selectedPatient.name}</strong>
              </p>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Anda tidak memiliki hak melihat berkas mentah. Masukkan kode penyakit untuk diverifikasi via Blockchain.
              </span>
            </div>

            {/* Search Bar ZKP */}
            <form onSubmit={handleZkpQuery} style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <div style={{ position: "relative", flex: 1 }}>
                <input
                  type="text"
                  placeholder="Ketik kode (Contoh: 101 untuk Covid, 202 untuk HIV)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ margin: 0, paddingLeft: "2.5rem" }}
                  required
                />
                <Search
                  size={18}
                  style={{ position: "absolute", left: "0.75rem", top: "1rem", color: "var(--text-muted)" }}
                />
              </div>
              <button type="submit" className="btn" disabled={zkpStatus === "scanning"}>
                Cek Bukti ZKP
              </button>
            </form>

            {/* Area Tampilan Interaktif & Status Scanning */}
            {zkpStatus === "scanning" && (
              <div className="scanning-box">
                <div className="scanning-line"></div>
                <p style={{ fontWeight: "600", color: "var(--medical-teal)" }} className="blink">
                  Men-generate Proof ZKP...
                </p>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Membuat bukti matematis & memverifikasi ke Hyperledger Besu...
                </span>
              </div>
            )}

            {zkpStatus === "result" && zkpResult && (
              <div
                style={{
                  padding: "1.25rem",
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: zkpResult.found ? "var(--success-green)" : "var(--danger-red)",
                  background: zkpResult.found ? "#f0fdf4" : "#fef2f2",
                  display: "flex",
                  alignItems: "start",
                  gap: "1rem",
                }}
              >
                {zkpResult.found ? (
                  <CheckCircle2 size={24} style={{ color: "var(--success-green)", flexShrink: 0, marginTop: "0.2rem" }} />
                ) : (
                  <XCircle size={24} style={{ color: "var(--danger-red)", flexShrink: 0, marginTop: "0.2rem" }} />
                )}
                <div style={{ width: "100%" }}>
                  <strong style={{ color: zkpResult.found ? "var(--success-green)" : "var(--danger-red)" }}>
                    Hasil Verifikasi Kriptografi Blockchain
                  </strong>
                  <p style={{ fontSize: "0.9rem", marginTop: "0.5rem", color: "var(--dark-slate)" }}>
                    {zkpResult.message}
                  </p>
                  
                  {zkpResult.txHash && (
                    <div style={{ marginTop: "1rem", padding: "0.5rem", background: "#fff", borderRadius: "4px", fontSize: "0.8rem", border: "1px dashed #ccc" }}>
                      <strong>TxHash:</strong> <code style={{ color: "#334155" }}>{formatHash(zkpResult.txHash)}</code>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}