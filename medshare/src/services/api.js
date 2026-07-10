// src/services/api.js
import axios from 'axios';

const API_URL = 'http://localhost:3001/api'; // Sesuaikan dengan port backend-mu

export const getLocalPatients = async (hospitalType) => {
    const response = await axios.get(`${API_URL}/record/list`, {
        params: { hospitalType }
    });
    return response.data;
};

export const createPatientRecord = async (data) => {
    // data berisi: { nikes, namaLengkap, dataMedisMentah, hospitalType }
    const response = await axios.post(`${API_URL}/record/add`, data);
    return response.data;
};