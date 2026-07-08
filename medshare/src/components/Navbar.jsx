// src/components/Navbar.jsx
import React from "react";
import { ShieldAlert } from "lucide-react";

export default function Navbar({ currentRole, setView }) {
  return (
    <nav className="navbar">
      <div>
        <div
          className="brand-logo"
          onClick={() => setView("landing")}
          style={{ cursor: "pointer" }}
        >
          <ShieldAlert size={28} /> medshare
        </div>
        <span className="brand-subtitle">
          Sistem Pertukaran Rekam Medis Aman & Terdesentralisasi
        </span>
      </div>
      {currentRole && (
        <span className="btn btn-secondary" style={{ fontSize: "0.85rem" }}>
          Role Aktif: {currentRole.toUpperCase()}
        </span>
      )}
    </nav>
  );
}
