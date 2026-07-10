// src/views/PortalPasien.jsx
import React, { useState, useEffect } from "react";
import { Shield, Wallet, FileText, Lock } from "lucide-react";

export default function PortalPasien() {
  const [walletAddress, setWalletAddress] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  // Pasien memegang data rekam medis lengkapnya di sini (Sesuai konsep kamu)
  const [patientData] = useState({
    name: "Asep",
    age: 42,
    bloodType: "O",
    // Ini data lengkapnya, tapi nanti yang dibuktikan ke dokter lewat ZKP cuma poin tertentu saja
    medicalHistory: [
      { penyakit: "Diabetes Melitus (E11)", status: "Aktif", sifat: "Sensitif (Tersembunyi dari RS B)" },
      { penyakit: "Pernah Operasi Fraktur Kaki Kanan (2022)", status: "Sembuh", sifat: "Relevan untuk Operasi" },
      { penyakit: "Alergi Antibiotik Penisilin", status: "Aktif", sifat: "Sangat Sensitif" }
    ]
  });

  // Cek apakah wallet sudah terhubung sebelumnya secara diam-diam
  useEffect(() => {
    checkWalletConnected();
  }, []);

  const checkWalletConnected = async () => {
    if (typeof window.ethereum !== "undefined") {
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsConnected(true);
      }
    }
  };

  // FUNGSI INI YANG AKAN MEMICU POPUP VALIDASI METAMASK BERSAMBUNG
  const handleConnectWallet = async () => {
    if (typeof window.ethereum !== "undefined") {
      try {
        setWalletAddress("Meminta izin...");
        // eth_requestAccounts wajib memunculkan popup MetaMask ke user
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsConnected(true);
        }
      } catch (error) {
        console.error("User menolak koneksi wallet", error);
        setWalletAddress("");
        setIsConnected(false);
        alert("Koneksi wallet dibatalkan oleh pengguna.");
      }
    } else {
      alert("MetaMask tidak ditemukan! Silakan install ekstensi MetaMask di browser Anda.");
    }
  };

  return (
    <div className="grid-2">
      {/* Kolom Kiri: Manajemen Profil & Wallet */}
      <div className="card">
        <h3>
          <Shield
            size={20}
            style={{ verticalAlign: "middle", marginRight: "0.5rem", color: "var(--medical-teal)" }}
          />{" "}
          Manajemen Kredensial Pasien
        </h3>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          Sebagai pasien, Anda memegang kendali penuh atas identitas kriptografi Anda. Hubungkan wallet Anda untuk memvalidasi kepemilikan rekam medis.
        </p>

        <label style={{ fontWeight: "600", display: "block", marginBottom: "0.5rem" }}>
          Nama Pasien di Sistem
        </label>
        <input
          type="text"
          value={patientData.name}
          disabled
          style={{ width: "100%", padding: "0.75rem", marginBottom: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)", background: "#f8fafc" }}
        />

        <label style={{ fontWeight: "600", display: "block", marginBottom: "0.5rem" }}>
          Status Koneksi MetaMask
        </label>
        
        {!isConnected ? (
          <button 
            onClick={handleConnectWallet}
            className="btn"
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", background: "#e0f2fe", color: "#0369a1", border: "1px solid #bae6fd" }}
          >
            <Wallet size={18} /> Hubungkan & Validasi Wallet
          </button>
        ) : (
          <div style={{ padding: "0.75rem", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", color: "#166534" }}>
            <p style={{ fontSize: "0.85rem", margin: 0, fontWeight: "600" }}>✓ Wallet Terverifikasi Bersambung</p>
            <code style={{ fontSize: "0.75rem", display: "block", marginTop: "0.25rem", wordBreak: "break-all" }}>{walletAddress}</code>
          </div>
        )}
      </div>

      {/* Kolom Kanan: Data Rekam Medis Lengkap (Hanya Dilihat Pasien) */}
      <div className="card">
        <h3>
          <FileText
            size={20}
            style={{ verticalAlign: "middle", marginRight: "0.5rem", color: "var(--medical-teal)" }}
          />{" "}
          Berkas Rekam Medis Mentah (Pemilik Data)
        </h3>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
          Berikut adalah seluruh riwayat medis Anda yang tersimpan di *Local Storage* aman Anda. Pihak Rumah Sakit lain tidak bisa melihat daftar ini secara utuh.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {patientData.medicalHistory.map((item, idx) => (
            <div 
              key={idx} 
              style={{ 
                padding: "1rem", 
                borderRadius: "8px", 
                border: "1px solid var(--border-color)",
                background: idx === 1 ? "rgba(15, 164, 156, 0.03)" : "#fff" 
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{item.penyakit}</strong>
                <span style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem", borderRadius: "4px", background: idx === 1 ? "#dcfce7" : "#fee2e2", color: idx === 1 ? "#166534" : "#991b1b" }}>
                  {idx === 1 ? "🔓 Diizinkan Kueri" : "🔒 Terkunci Total"}
                </span>
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: "0.25rem 0 0 0" }}>
                Status: {item.status} • Kategori: <span style={{ fontStyle: "italic" }}>{item.sifat}</span>
              </p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "1.5rem", padding: "0.75rem", background: "#fffbeb", borderLeft: "4px solid var(--warning-amber)", borderRadius: "4px", display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Lock size={20} style={{ color: "var(--warning-amber)", flexShrink: 0 }} />
          <span style={{ fontSize: "0.75rem", color: "#92400e" }}>
            **ZKP Layer Active:** Saat Dokter RS B melakukan kueri tindakan operasi, sistem hanya akan menerbitkan bukti matematika untuk item "Operasi Fraktur Kaki". Riwayat Diabetes dan Alergi Anda tidak akan bocor ke layar mereka.
          </span>
        </div>
      </div>
    </div>
  );
}