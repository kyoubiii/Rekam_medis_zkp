// src/views/PortalDokterRSA.jsx
import React, { useState } from "react";
import { Database, CheckCircle } from "lucide-react";

export default function PortalDokterRSA() {
  const [pasien, setPasien] = useState("Asep");
  const [icdCode, setIcdCode] = useState("E11");
  const [medicalData, setMedicalData] = useState(
    "Gula Darah: 250 mg/dL | Diagnosis: Diabetes",
  );
  const [statusMsg, setStatusMsg] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatusMsg("Processing");
    setTimeout(() => {
      setStatusMsg("Success");
    }, 2000);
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
          Data asli disimpan di DB Lokal RS Muhammadiyah, Hash komitmen dikirim
          ke Hyperledger Besu.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Pilih Pasien</label>
          <select value={pasien} onChange={(e) => setPasien(e.target.value)}>
            <option value="Asep">Asep</option>
            <option value="Ujang">Ujang</option>
            <option value="Ilham">Ilham</option>
          </select>

          <label>Kode Standar Medis (ICD-10)</label>
          <input
            type="text"
            value={icdCode}
            onChange={(e) => setIcdCode(e.target.value)}
            placeholder="Misal: E11 untuk Diabetes, A91 untuk DBD"
            required
          />

          <label>Data Medis Asli (Lokal)</label>
          <textarea
            rows="3"
            value={medicalData}
            onChange={(e) => setMedicalData(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
              marginBottom: "1rem",
            }}
          />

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
            Silakan isi form dan kirim data untuk melihat visualisasi status
            pengiriman blockchain.
          </p>
        )}

        {statusMsg === "Processing" && (
          <div className="scanning-box" style={{ width: "100%" }}>
            <div className="scanning-line"></div>
            <p style={{ fontWeight: "600", color: "var(--medical-teal)" }}>
              Mengompilasi Data Medis...
            </p>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Membuat root hash lokal ➡️ Menyiapkan State Anchor ke Jaringan
              Besu
            </span>
          </div>
        )}

        {statusMsg === "Success" && (
          <div style={{ color: "var(--success-green)" }}>
            <CheckCircle size={64} style={{ marginBottom: "1rem" }} />
            <h4>Komitmen Blockchain Berhasil!</h4>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.85rem",
                marginTop: "0.5rem",
              }}
            >
              Data asli aman di server RS A.
              <br />
              Hash Kriptografi ZKP:{" "}
              <code
                style={{
                  background: "#f1f5f9",
                  padding: "0.2rem 0.5rem",
                  borderRadius: "4px",
                }}
              >
                0x9f82...812a
              </code>{" "}
              berhasil di-sauce ke blok jaringan.
            </p>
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
