import axios from "axios";

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL ?? "/api/v1"}/live-monitoring`;

export const LiveMonitoringService = {
  getLiveMonitoringData: async () => {
    const response = await axios.get(`${API_BASE_URL}/`);
    return response.data;
  },
  startMonitoring: async () => {
    const response = await axios.post(`${API_BASE_URL}/start`);
    return response.data;
  },
  stopMonitoring: async () => {
    const response = await axios.post(`${API_BASE_URL}/stop`);
    return response.data;
  },
  getRawLogs: async (limit: number = 50) => {
    const response = await axios.get(`${API_BASE_URL}/raw-logs?limit=${limit}`);
    return response.data;
  },
  simulateAttack: async () => {
    const response = await axios.post(`${API_BASE_URL}/simulate-attack`);
    return response.data;
  }
};
