// src/views/LandingPage.jsx
import React, { useState } from "react";
import { Wallet, User, Stethoscope } from "lucide-react";

export default function LandingPage({ onLogin }) {
  const [walletConnected, setWalletConnected] = useState(false);
  const [address, setAddress] = useState("");

  // FUNGSI BARU: Koneksi MetaMask Sungguhan
  const connectWallet = async () => {
    // Mengecek apakah MetaMask terinstall di browser
    if (typeof window.ethereum !== 'undefined') {
      try {
        // Meminta user untuk login/memilih akun di MetaMask
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // Mengambil address pertama yang dipilih user
        const userAddress = accounts[0];
        setAddress(userAddress);
        setWalletConnected(true);
      } catch (error) {
        console.error("Gagal koneksi MetaMask:", error);
        alert("Gagal menghubungkan wallet. Pastikan Anda mengizinkan akses di MetaMask.");
      }
    } else {
      alert("MetaMask tidak terdeteksi! Silakan install ekstensi MetaMask di browser Anda.");
    }
  };

  // Fungsi pembantu untuk menyingkat address (misal: 0x1234...abcd)
  const formatAddress = (addr) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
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
            Hubungkan dompet kripto (MetaMask) Anda untuk mengakses rekam medis terdesentralisasi.
          </p>
          <button
            className="btn"
            onClick={connectWallet}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              cursor: "pointer"
            }}
          >
            <Wallet size={18} /> Hubungkan MetaMask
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
            <span style={{ color: "var(--medical-teal)", fontFamily: "monospace", fontSize: "1rem" }}>
              {formatAddress(address)}
            </span>
          </div>

          <p style={{ fontWeight: "600", marginBottom: "1rem" }}>
            Pilih Peran Anda:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <button
              className="btn btn-secondary"
              onClick={() => onLogin("pasien")}
              style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", textAlign: "left" }}
            >
              <User size={24} />
              <div>
                <strong>Portal Pasien</strong>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Atur izin akses data rekam medis Anda sepenuhnya.
                </div>
              </div>
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => onLogin("dokter_a")}
              style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", textAlign: "left" }}
            >
              <Stethoscope size={24} />
              <div>
                <strong>Portal Dokter RS A (RS Muhammadiyah)</strong>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Pengisi Data Historis & Pendaftar Hash Kriptografi.
                </div>
              </div>
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => onLogin("dokter_b")}
              style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem", textAlign: "left" }}
            >
              <Stethoscope size={24} />
              <div>
                <strong>Portal Dokter RS B (RS Al Ihsan)</strong>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Dashboard Pemeriksaan Berbasis Bukti ZKP.
                </div>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}