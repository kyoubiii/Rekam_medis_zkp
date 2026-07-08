// src/views/PortalPasien.jsx
import React, { useState } from "react";
import { Shield, Eye, ShieldAlert } from "lucide-react";

export default function PortalPasien() {
  const [name, setName] = useState("Asep");
  const [logs, setLogs] = useState([
    {
      id: 1,
      doctor: "Dokter RS B (Al Ihsan)",
      action: "Mengecek status Diabetes (Kode: E11)",
      result: "Valid (True)",
      time: "Kemarin, 14:20",
      allowed: true,
    },
    {
      id: 2,
      doctor: "Dokter RS A (Muhammadiyah)",
      action: "Mengunggah Komitmen Medis Baru",
      result: "Hash Created",
      time: "3 Hari lalu",
      allowed: true,
    },
  ]);

  const toggleAccess = (id) => {
    setLogs(
      logs.map((log) =>
        log.id === id ? { ...log, allowed: !log.allowed } : log,
      ),
    );
  };

  return (
    <div className="grid-2">
      <div className="card">
        <h3>
          <Shield
            size={20}
            style={{ verticalAlign: "middle", marginRight: "0.5rem" }}
          />{" "}
          Manajemen Profil Pasien
        </h3>
        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--text-muted)",
            marginBottom: "1.5rem",
          }}
        >
          Identitas asli Anda terikat aman secara kriptografis pada smart
          contract.
        </p>

        <label>Nama Asli di Sistem</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label>Wallet Address terikat</label>
        <input
          type="text"
          value="0x71C939160591b49c3b...a49c3b"
          disabled
          style={{ background: "#f1f5f9" }}
        />
      </div>

      <div className="card">
        <h3>
          <Eye
            size={20}
            style={{ verticalAlign: "middle", marginRight: "0.5rem" }}
          />{" "}
          Log Riwayat Akses (Audit Trail)
        </h3>
        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--text-muted)",
            marginBottom: "1rem",
          }}
        >
          Anda memegang kendali penuh. Cabut hak akses kueri kapan saja.
        </p>

        {logs.map((log) => (
          <div
            key={log.id}
            style={{
              borderBottom: "1px solid var(--border-color)",
              padding: "1rem 0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <p style={{ fontWeight: "600", fontSize: "0.9rem" }}>
                {log.doctor}
              </p>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                {log.action} •{" "}
                <span style={{ color: "var(--medical-teal)" }}>
                  {log.result}
                </span>
              </p>
              <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                {log.time}
              </span>
            </div>
            <button
              className={`btn ${log.allowed ? "" : "btn-secondary"}`}
              style={{
                fontSize: "0.75rem",
                padding: "0.4rem 0.8rem",
                background: log.allowed
                  ? "var(--danger-red)"
                  : "var(--success-green)",
              }}
              onClick={() => toggleAccess(log.id)}
            >
              {log.allowed ? "Cabut Izin" : "Izinkan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
