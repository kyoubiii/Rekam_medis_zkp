import React, { useState } from 'react';
import { ethers } from 'ethers';
import HospitalPortal from './pages/HospitalPortal';

function App() {
  const [walletAddress, setWalletAddress] = useState('');
  const [activeHospital, setActiveHospital] = useState(null); // 'RSA' atau 'RSB'

  const connectWallet = async (hospitalType) => {
    if (window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        
        setWalletAddress(address);
        setActiveHospital(hospitalType);
      } catch (error) {
        console.error("Gagal koneksi MetaMask:", error);
        alert("Koneksi ditolak oleh pengguna!");
      }
    } else {
      alert("Tolong install ekstensi MetaMask terlebih dahulu!");
    }
  };

  if (!activeHospital) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f6f9' }}>
        <h2>Sistem Rujukan Medis Zero-Knowledge Proof</h2>
        <p>Silakan masuk dan hubungkan dompet kripto Rumah Sakit.</p>
        
        <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
          <button onClick={() => connectWallet('RSA')} style={{ padding: '15px 30px', fontSize: '16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            🏥 Masuk sebagai RS A (Pusat)
          </button>
          <button onClick={() => connectWallet('RSB')} style={{ padding: '15px 30px', fontSize: '16px', background: '#28a745', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            🏥 Masuk sebagai RS B (Rujukan)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header Info Status Login */}
      <div style={{ background: '#343a40', color: 'white', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>Portal {activeHospital === 'RSA' ? 'Rumah Sakit A' : 'Rumah Sakit B'}</h3>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <span style={{ fontSize: '14px', background: '#495057', padding: '5px 10px', borderRadius: '5px' }}>
            💳 {walletAddress.substring(0, 6)}...{walletAddress.substring(38)}
          </span>
          <button onClick={() => setActiveHospital(null)} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      {/* Memuat Portal Rumah Sakit */}
      <HospitalPortal hospitalType={activeHospital} />
    </div>
  );
}

export default App;