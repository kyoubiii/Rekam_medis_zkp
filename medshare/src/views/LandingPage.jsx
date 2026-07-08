// src/views/LandingPage.jsx
import React, { useState } from "react";
import { Wallet, User, Stethoscope } from "lucide-react";

export default function LandingPage({ onLogin }) {
  const [walletConnected, setWalletConnected] = useState(false);
  const [address, setAddress] = useState("");

  const connectWallet = () => {
    setWalletConnected(true);
    setAddress("0x71C...a49c3b");
  };

  return (
    <div style={{ maxWidth: "500px", margin: "4rem auto" }} className="card">
      <h2
        style={{
          textAlign: "center",
          marginBottom: "1.5rem",
          color: "var(--medical-teal)",
        }}
      >
        Selamat Datang di MedShare
      </h2>

      {!walletConnected ? (
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
            Hubungkan cryptographic wallet Anda untuk mengakses rekam medis
            terdesentralisasi.
          </p>
          <button
            className="btn"
            onClick={connectWallet}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <Wallet size={18} /> Hubungkan Konek Wallet
          </button>
        </div>
      ) : (
        <div>
          <div
            style={{
              background: "#f8fafc",
              padding: "0.75rem",
              borderRadius: "8px",
              fontSize: "0.85rem",
              marginBottom: "1.5rem",
              border: "1px solid var(--border-color)",
            }}
          >
            <strong>Connected Wallet:</strong>{" "}
            <span style={{ color: "var(--medical-teal)" }}>{address}</span>
          </div>

          <p style={{ fontWeight: "600", marginBottom: "1rem" }}>
            Pilih Peran Anda:
          </p>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <button
              className="btn btn-secondary"
              onClick={() => onLogin("pasien")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                padding: "1rem",
                textAlign: "left",
              }}
            >
              <User size={24} />
              <div>
                <strong>Portal Pasien</strong>
                <div
                  style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                >
                  Atur izin akses data rekam medis Anda sepenuhnya.
                </div>
              </div>
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => onLogin("dokter_a")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                padding: "1rem",
                textAlign: "left",
              }}
            >
              <Stethoscope size={24} />
              <div>
                <strong>Portal Dokter RS A (RS Muhammadiyah)</strong>
                <div
                  style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                >
                  Pengisi Data Historis & Penerbit Komitmen Kriptografi.
                </div>
              </div>
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => onLogin("dokter_b")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                padding: "1rem",
                textAlign: "left",
              }}
            >
              <Stethoscope size={24} />
              <div>
                <strong>Portal Dokter RS B (RS Al Ihsan)</strong>
                <div
                  style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                >
                  Dashboard Operasi / Pemeriksaan Berbasis Kueri ZKP.
                </div>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
