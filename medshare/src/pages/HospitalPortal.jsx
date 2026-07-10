import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';

const CONTRACT_ADDRESS = "0xfeae27388A65eE984F452f86efFEd42AaBD438FD"; 
const API_URL = "http://localhost:3001/api";

const contractABI = [
    "function registerRecord(string _recordId, uint256 _expectedHash) public",
    "function verifyMedicalProof(string _recordId, uint256[2] a, uint256[2][2] b, uint256[2] c, uint256[3] input) public returns (bool)"
];

const HospitalPortal = ({ hospitalType }) => {
    const [activeTab, setActiveTab] = useState('ADD'); 
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);

    // --- STATE ISSUER (TAMBAH DATA) ---
    const [formData, setFormData] = useState({ 
        nik: '', // NIK Asli (Disembunyikan di DB)
        namaLengkap: '', 
        diseaseName: '', 
        labResult: '0', 
        salt: '',
        anonymousId: '' // ID yang dipakai RS B buat nanya
    });

    // --- STATE VERIFIER (TANYA DATA) ---
    const [queryData, setQueryData] = useState({ idRujukan: '', pertanyaanPenyakit: '' });
    const [verifyResult, setVerifyResult] = useState(null);

    useEffect(() => {
        if (activeTab === 'ADD') fetchLocalPatients();
    }, [activeTab, hospitalType]);

    const fetchLocalPatients = async () => {
        try {
            const response = await axios.get(`${API_URL}/record/list`, { params: { hospitalType } });
            setPatients(response.data);
        } catch (error) {
            console.error("Gagal load data pasien", error);
        }
    };

    // Auto-generate Kunci Rahasia dan ID Anonim
    const generateSecurityKeys = () => {
        const randomSalt = Math.floor(100000 + Math.random() * 900000).toString();
        // Bikin ID Acak (Misal: RS-A-8F2A)
        const randomId = `RS-${hospitalType}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        setFormData({ ...formData, salt: randomSalt, anonymousId: randomId });
    };

    const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.anonymousId) return alert("Klik tombol Generate Kunci Keamanan dulu!");
    setLoading(true);

    try {
        const payload = {
            nikes: formData.anonymousId, 
            namaLengkap: formData.namaLengkap,
            dataMedisMentah: JSON.stringify({
                nikAsli: formData.nik, 
                diseaseCode: formData.diseaseName,
                labResult: parseInt(formData.labResult),
                salt: parseInt(formData.salt)
            }),
            hospitalType: hospitalType
        };
        
        // 1. Simpan ke MongoDB (Off-chain)
        console.log("[1] Menyimpan ke database lokal...");
        const apiResponse = await axios.post(`${API_URL}/record/add`, payload);
        
        // 2. Ambil hash sesuai dengan struktur API kamu
       // ... kode atas handleAddSubmit aman ...
        const hashDariBackend = apiResponse.data.blockchainTarget.hash;

        if (!hashDariBackend) {
            throw new Error("Hash dari backend kosong!");
        }


        console.log(`[2] Poseidon Hash Pasien: ${hashDariBackend}. Membuka MetaMask...`);

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);

        // Kirim ke blockchain dengan hash yang sudah diproteksi prefix 0x
        const tx = await contract.registerRecord(formData.anonymousId, hashDariBackend);

        console.log("[3] Transaksi dikirim! Menunggu konfirmasi block Besu...");
        const receipt = await tx.wait(); // Tunggu sampai block bereksekusi

        console.log("[4] Transaksi sukses di block:", receipt.blockNumber);
        alert(`✅ SUCCESS! Data tersimpan di DB & Blockchain!\nID: ${formData.anonymousId}`);
        // ... sisa kode reset form ...
        
        // Bersihkan form
        setFormData({ nik: '', namaLengkap: '', diseaseName: '', labResult: '0', salt: '', anonymousId: '' });
        fetchLocalPatients();
    } catch (error) {
        console.error("Gagal eksekusi:", error);
        alert("Gagal simpan data: " + (error.reason || error.message));
    } finally {
        setLoading(false);
    }
};
    const handleVerifySubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setVerifyResult(null);

        try {
            // Minta backend memverifikasi pertanyaan spesifik ini
            const response = await axios.post(`${API_URL}/verify-zkp`, { 
                recordId: queryData.idRujukan,
                queryDisease: queryData.pertanyaanPenyakit
            });
            
            setVerifyResult({ success: true, message: response.data.message });
        } catch (error) {
            // Jika backend menolak (karena beda penyakit), akan masuk ke sini
            setVerifyResult({ success: false, error: error.response?.data?.error || "Kueri gagal diverifikasi." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ marginBottom: '20px', borderBottom: '2px solid #dee2e6', paddingBottom: '10px' }}>
                <button onClick={() => setActiveTab('ADD')} style={{ marginRight: '10px', padding: '10px', background: activeTab === 'ADD' ? '#007bff' : '#e9ecef', color: activeTab === 'ADD' ? 'white' : 'black', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                    ➕ Terbitkan Riwayat Medis
                </button>
                <button onClick={() => setActiveTab('VERIFY')} style={{ padding: '10px', background: activeTab === 'VERIFY' ? '#28a745' : '#e9ecef', color: activeTab === 'VERIFY' ? 'white' : 'black', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                    🔍 Kueri Rujukan Spesifik
                </button>
            </div>

            {/* TAB TAMBAH PASIEN (ISSUER) */}
            {activeTab === 'ADD' && (
                <div style={{ display: 'flex', gap: '40px' }}>
                    <form onSubmit={handleAddSubmit} style={{ display: 'grid', gap: '15px', maxWidth: '400px', flex: 1 }}>
                        <h3>Data Privasi Pasien</h3>
                        <input type="text" placeholder="NIK Asli (Akan Dienkripsi Penuh)" value={formData.nik} onChange={(e) => setFormData({...formData, nik: e.target.value})} required />
                        <input type="text" placeholder="Nama Lengkap" value={formData.namaLengkap} onChange={(e) => setFormData({...formData, namaLengkap: e.target.value})} required />
                        
                        <h3 style={{ marginTop: '10px' }}>Tindakan / Diagnosa</h3>
                        <input type="text" placeholder="Contoh: OPERASIKAKI, HIV, DIABETES" value={formData.diseaseName} onChange={(e) => setFormData({...formData, diseaseName: e.target.value})} required />
                        
                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                            <input type="text" placeholder="ID Rujukan Anonim" value={formData.anonymousId} readOnly required style={{ flex: 1, background: '#e9ecef' }} />
                            <button type="button" onClick={generateSecurityKeys}>Buat Kunci & ID Anonim</button>
                        </div>
                        
                        <button type="submit" disabled={loading} style={{ background: '#007bff', color: 'white', padding: '10px', marginTop: '10px' }}>
                            {loading ? 'Memproses ke Blockchain...' : 'Simpan & Dapatkan Bukti'}
                        </button>
                    </form>

                    <div style={{ flex: 1 }}>
                        <h3>Riwayat Terbitan {hospitalType}</h3>
                        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: '#e9ecef' }}><tr><th>ID Rujukan (Anonim)</th><th>Nama Pasien</th></tr></thead>
                            <tbody>
                                {patients.map((p, i) => (
                                    <tr key={i}><td><strong>{p.nik}</strong></td><td>{p.namaLengkap}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB TANYA RUJUKAN (VERIFIER) */}
            {activeTab === 'VERIFY' && (
                <div style={{ maxWidth: '600px', background: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
                    <h3>Sistem Tanya Jawab Medis (ZKP)</h3>
                    <p style={{ color: '#666', fontSize: '14px' }}>Anda tidak akan melihat keseluruhan rekam medis. Masukkan ID Rujukan dan tanyakan spesifik riwayat tindakan yang ingin Anda ketahui kebenarannya.</p>
                    
                    <form onSubmit={handleVerifySubmit} style={{ display: 'grid', gap: '15px' }}>
                        <input type="text" placeholder="Masukkan ID Rujukan (Cth: RS-A-8F2A)" value={queryData.idRujukan} onChange={(e) => setQueryData({...queryData, idRujukan: e.target.value})} required style={{ padding: '10px' }} />
                        <input type="text" placeholder="Pertanyaan Riwayat (Cth: OPERASIKAKI)" value={queryData.pertanyaanPenyakit} onChange={(e) => setQueryData({...queryData, pertanyaanPenyakit: e.target.value})} required style={{ padding: '10px' }} />
                        
                        <button type="submit" disabled={loading} style={{ background: '#28a745', color: 'white', border: 'none', padding: '12px', cursor: 'pointer', fontWeight: 'bold' }}>
                            {loading ? 'Mengecek Matematika ZKP...' : 'Kirim Pertanyaan ke Jaringan'}
                        </button>
                    </form>

                    {verifyResult && (
                        <div style={{ marginTop: '20px', padding: '20px', borderRadius: '8px', background: verifyResult.success ? '#d4edda' : '#f8d7da', border: verifyResult.success ? '1px solid #c3e6cb' : '1px solid #f5c6cb' }}>
                            <h4 style={{ margin: 0, color: verifyResult.success ? '#155724' : '#721c24' }}>
                                {verifyResult.success ? `✅ JAWABAN: IYA, BENAR!` : `❌ JAWABAN: TIDAK / SALAH`}
                            </h4>
                            <p style={{ marginTop: '10px', color: verifyResult.success ? '#155724' : '#721c24' }}>
                                {verifyResult.success ? verifyResult.message : verifyResult.error}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HospitalPortal;