import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const api = axios.create({
  baseURL: "https://freto-api.onrender.com",
  timeout: 55000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("@freto:token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Garantir que o corpo nunca seja enviado vazio ou sem serializacao JSON no Android
    if (config.data !== undefined && config.data !== null && typeof config.data === "object") {
      config.data = JSON.stringify(config.data);
    }

    return config;
  },
  (erro) => Promise.reject(erro)
);

export default api; 