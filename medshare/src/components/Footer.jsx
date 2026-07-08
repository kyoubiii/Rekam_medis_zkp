// src/components/Footer.jsx
import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        &copy; {new Date().getFullYear()} <strong>MedShare</strong>. Dibuat
        dengan integrasi Zero-Knowledge Proof & Privacy-First Architecture.
      </p>
    </footer>
  );
}
