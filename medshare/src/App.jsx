// src/App.jsx
import React, { useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LandingPage from "./views/LandingPage";
import PortalPasien from "./views/PortalPasien";
import PortalDokterRSA from "./views/PortalDokterRSA";
import PortalDokterRSB from "./views/PortalDokterRSB";

function App() {
  const [view, setView] = useState("landing"); // landing, pasien, dokter_a, dokter_b
  const [role, setRole] = useState(null);

  const handleLogin = (selectedRole) => {
    setRole(selectedRole);
    setView(selectedRole);
  };

  const renderView = () => {
    switch (view) {
      case "pasien":
        return <PortalPasien />;
      case "dokter_a":
        return <PortalDokterRSA />;
      case "dokter_b":
        return <PortalDokterRSB />;
      default:
        return <LandingPage onLogin={handleLogin} />;
    }
  };

  return (
    <div className="medshare-app">
      <Navbar currentRole={role} setView={setView} />
      <main className="container">
        {view !== "landing" && (
          <button
            className="btn btn-secondary"
            onClick={() => {
              setView("landing");
              setRole(null);
            }}
            style={{
              marginBottom: "1.5rem",
              padding: "0.5rem 1rem",
              fontSize: "0.85rem",
            }}
          >
            ← Kembali Pilih Peran
          </button>
        )}
        {renderView()}
      </main>
      <Footer />
    </div>
  );
}

export default App;
