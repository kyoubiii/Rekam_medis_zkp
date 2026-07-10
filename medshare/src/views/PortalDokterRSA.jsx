// src/views/PortalDokterRSA.jsx
import React, { useState } from "react";
import { Database, CheckCircle, XCircle } from "lucide-react";

export default function PortalDokterRSA() {
  // Diselaraskan dengan data mockDatabase di Backend (server.js)
  const [recordId, setRecordId] = useState("RM-001");
  const [statusMsg, setStatusMsg] = useState("");
  const [txHash, setTxHash] = useState("");
  const [expectedHash, setExpectedHash] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("Processing");
    setErrorMessage("");

    try {
      // Menembak API Backend Node.js
      const response = await fetch("http://localhost:3001/api/register-record", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ recordId: recordId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal menghubungi server");
      }

      // Menyimpan respons dari blockchain
      setTxHash(data.txHash);
      setExpectedHash(data.expectedHash);
      setStatusMsg("Success");

    } catch (error) {
      console.error(error);
      setErrorMessage(error.message);
      setStatusMsg("Error");
    }
  };

  // Fungsi pembantu untuk memotong hash panjang agar rapi di layar
  const formatHash = (hash) => {
    if (!hash) return "";
    return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
  };

  return (
    <div className="grid-2">
      <div className="card">
        <h3>
          <Database
            size={20}
            style={{ verticalAlign: "middle", marginRight: "0.5rem" }}
          />{" "}
          Input Rekam Medis (Off-Chain)
        </h3>
        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--text-muted)",
            marginBottom: "1rem",
          }}
        >
          Data asli disimpan di DB Lokal RS Muhammadiyah, Hash komitmen dikirim ke Hyperledger Besu.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Pilih Data Pasien (Sesuai DB Lokal)</label>
          <select value={recordId} onChange={(e) => setRecordId(e.target.value)} style={{ marginBottom: "1rem", width: "100%", padding: "0.75rem", borderRadius: "8px" }}>
            <option value="RM-001">Asep (RM-001) - Data: COVID-19</option>
            <option value="RM-002">Ujang (RM-002) - Data: HIV</option>
          </select>

          <button type="submit" className="btn" style={{ width: "100%" }}>
            Simpan & Generate Cryptographic Hash
          </button>
        </form>
      </div>

      <div
        className="card"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        {statusMsg === "" && (
          <p style={{ color: "var(--text-muted)" }}>
            Silakan pilih pasien dan kirim data untuk melihat status komitmen ke jaringan blockchain.
          </p>
        )}

        {statusMsg === "Processing" && (
          <div className="scanning-box" style={{ width: "100%" }}>
            <div className="scanning-line"></div>
            <p style={{ fontWeight: "600", color: "var(--medical-teal)" }}>
              Mengompilasi Poseidon Hash...
            </p>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Mengamankan data off-chain ➡️ Menulis state ke Hyperledger Besu
            </span>
          </div>
        )}

        {statusMsg === "Error" && (
          <div style={{ color: "red" }}>
            <XCircle size={64} style={{ marginBottom: "1rem", margin: "0 auto" }} />
            <h4>Gagal Mengirim Data!</h4>
            <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>{errorMessage}</p>
            <button className="btn btn-secondary" onClick={() => setStatusMsg("")} style={{ marginTop: "1rem" }}>Coba Lagi</button>
          </div>
        )}

        {statusMsg === "Success" && (
          <div style={{ color: "var(--success-green)" }}>
            <CheckCircle size={64} style={{ marginBottom: "1rem", margin: "0 auto" }} />
            <h4>Komitmen Blockchain Berhasil!</h4>
            <div
              style={{
                color: "var(--text-muted)",
                fontSize: "0.85rem",
                marginTop: "1rem",
                textAlign: "left",
                background: "#f8fafc",
                padding: "1rem",
                borderRadius: "8px",
                border: "1px solid var(--border-color)"
              }}
            >
              <p style={{ margin: "0 0 0.5rem 0" }}><strong>Data asli:</strong> Aman di server RS A.</p>
              <p style={{ margin: "0 0 0.5rem 0" }}>
                <strong>Hash ZKP:</strong>{" "}
                <code style={{ background: "#e2e8f0", padding: "0.2rem 0.4rem", borderRadius: "4px", color: "#334155" }}>
                  {formatHash(expectedHash)}
                </code>
              </p>
              <p style={{ margin: 0 }}>
                <strong>TxHash Besu:</strong>{" "}
                <code style={{ background: "#e2e8f0", padding: "0.2rem 0.4rem", borderRadius: "4px", color: "#334155" }}>
                  {formatHash(txHash)}
                </code>
              </p>
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => setStatusMsg("")}
              style={{ marginTop: "1.5rem", fontSize: "0.8rem" }}
            >
              Input Data Baru
            </button>
          </div>
        )}
      </div>
    </div>
  );
}