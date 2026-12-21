
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000",
  timeout: 120000,
});

export const sendMessage = async (
  query,
  history = []
) => {
  const { data } = await api.post("/chat", {
    query,
    history,
  });

  return data;
};

export const optimizeHealthcare = async (payload) => {
  const { data } = await api.post("/optimize", payload);
  return data;
};

export const predictCost = async (payload) => {
  const { data } = await api.post("/predict-cost", payload);
  return data;
};

export const getCities = async () => {
  const { data } = await api.get("/cities");
  return data.cities;
};

export const getTreatments = async () => {
  const { data } = await api.get("/treatments");
  return data.treatments;
};

export const getSpecialties = async () => {
  const { data } = await api.get("/specialties");
  return data.specialties;
};

export const getSchemes = async () => {
  const { data } = await api.get("/schemes");
  return data.schemes;
};

export const getHospitals = async (params) => {
  const { data } = await api.get("/hospitals", {
    params,
  });

  return data.hospitals;
};

export const getAnalytics = async () => {
  const { data } = await api.get("/analytics");

  return data;
};
export default api;


