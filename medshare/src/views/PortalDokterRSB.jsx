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

  const patients = [
    { name: "Asep", age: 42, wallet: "0x71C...3b" },
    { name: "Ujang", age: 35, wallet: "0xf39...22" },
    { name: "Ilham", age: 29, wallet: "0x3c4...11" },
  ];

  const handleZkpQuery = (e) => {
    e.preventDefault();
    if (!searchQuery) return;

    setZkpStatus("scanning");

    setTimeout(() => {
      setZkpStatus("result");
      // Simulasi logika pembuktian ZKP secara real-time
      // Anggap saja Asep memiliki rekam medis E11 (Diabetes) dari data RS A sebelumnya
      if (
        selectedPatient === "Asep" &&
        (searchQuery.toUpperCase() === "E11" ||
          searchQuery.toLowerCase() === "diabetes")
      ) {
        setZkpResult({
          found: true,
          message: `TRUE / TERKONFIRMASI: Pasien memiliki riwayat berkaitan dengan "${searchQuery}". (Data Asli Angka/Nilai Sensitif Tetap Disembunyikan)`,
        });
      } else {
        setZkpResult({
          found: false,
          message: `FALSE: Pasien bebas risiko dari indikasi kode "${searchQuery}" berdasarkan sirkuit bukti di Blockchain.`,
        });
      }
    }, 2500);
  };

  return (
    <div className="grid-2">
      {/* Kolom Kiri: Pilih Pasien */}
      <div className="card">
        <h3>
          <Activity
            size={20}
            style={{
              verticalAlign: "middle",
              marginRight: "0.5rem",
              color: "var(--medical-teal)",
            }}
          />{" "}
          Pasien di Ruang Tindakan / UGD
        </h3>
        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--text-muted)",
            marginBottom: "1.5rem",
          }}
        >
          Klik nama pasien yang membutuhkan verifikasi predikat medis mendesak.
        </p>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
        >
          {patients.map((p, idx) => (
            <div
              key={idx}
              onClick={() => {
                setSelectedPatient(p.name);
                setZkpStatus("idle");
              }}
              style={{
                padding: "1rem",
                borderRadius: "8px",
                border: "1px solid",
                borderColor:
                  selectedPatient === p.name
                    ? "var(--medical-teal)"
                    : "var(--border-color)",
                background:
                  selectedPatient === p.name
                    ? "rgba(15, 164, 156, 0.05)"
                    : "transparent",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "between",
                  width: "100%",
                }}
              >
                <strong>{p.name}</strong>
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: "0.8rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {p.age} Tahun
                </span>
              </div>
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "#94a3b8",
                  fontFamily: "monospace",
                }}
              >
                Wallet: {p.wallet}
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
            style={{
              verticalAlign: "middle",
              marginRight: "0.5rem",
              color: "var(--medical-teal)",
            }}
          />{" "}
          Panel Riwayat Medis Terkunci (ZKP Layer)
        </h3>

        {!selectedPatient ? (
          <p
            style={{
              color: "var(--text-muted)",
              marginTop: "2rem",
              textAlign: "center",
            }}
          >
            Silakan pilih pasien di sebelah kiri terlebih dahulu untuk membuka
            sirkuit kueri biner.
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
                🔒 Mode Privasi Penuh Aktif untuk Pasien:{" "}
                <strong>{selectedPatient}</strong>
              </p>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Anda tidak memiliki hak melihat berkas mentah. Masukkan kode
                indikasi untuk memicu Zero-Knowledge Verifier.
              </span>
            </div>

            {/* Search Bar ZKP */}
            <form
              onSubmit={handleZkpQuery}
              style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}
            >
              <div style={{ position: "relative", flex: 1 }}>
                <input
                  type="text"
                  placeholder="Ketik kode ICD-10 atau penyakit (Contoh: E11 atau Diabetes)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ margin: 0, paddingLeft: "2.5rem" }}
                />
                <Search
                  size={18}
                  style={{
                    position: "absolute",
                    left: "0.75rem",
                    top: "1rem",
                    color: "var(--text-muted)",
                  }}
                />
              </div>
              <button
                type="submit"
                className="btn"
                disabled={zkpStatus === "scanning"}
              >
                Cek / Tanya Blockchain
              </button>
            </form>

            {/* Area Tampilan Interaktif & Status Scanning */}
            {zkpStatus === "scanning" && (
              <div className="scanning-box">
                <div className="scanning-line"></div>
                <p
                  style={{ fontWeight: "600", color: "var(--medical-teal)" }}
                  className="blink"
                >
                  Memproses Proving System...
                </p>
                <span
                  style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                >
                  Menghitung saksi komitmen & mencocokkan Hash ke Hyperledger
                  Besu Smart Contract
                </span>
              </div>
            )}

            {zkpStatus === "result" && zkpResult && (
              <div
                style={{
                  padding: "1.25rem",
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: zkpResult.found
                    ? "var(--success-green)"
                    : "var(--danger-red)",
                  background: zkpResult.found ? "#f0fdf4" : "#fef2f2",
                  display: "flex",
                  alignItems: "start",
                  gap: "1rem",
                }}
              >
                {zkpResult.found ? (
                  <CheckCircle2
                    size={24}
                    style={{
                      color: "var(--success-green)",
                      flexShrink: 0,
                      marginTop: "0.2rem",
                    }}
                  />
                ) : (
                  <XCircle
                    size={24}
                    style={{
                      color: "var(--danger-red)",
                      flexShrink: 0,
                      marginTop: "0.2rem",
                    }}
                  />
                )}
                <div>
                  <strong
                    style={{
                      color: zkpResult.found
                        ? "var(--success-green)"
                        : "var(--danger-red)",
                    }}
                  >
                    Hasil Verifikasi Kriptografi
                  </strong>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      marginTop: "0.25rem",
                      color: "var(--dark-slate)",
                    }}
                  >
                    {zkpResult.message}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
