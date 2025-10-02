// src/api/client.ts
import axios from "axios";
import { keycloak } from "../auth/keycloak";

const api = axios.create({
  baseURL: import.meta.env.VITE_API || "http://localhost:8080",
});

// Her istekte token’ı 30 sn eşiğiyle yenile ve header’a koy
api.interceptors.request.use(async (config) => {
  if (keycloak.authenticated) {
    await keycloak.updateToken(30).catch(() => keycloak.login());
    config.headers = config.headers ?? {};
    (config.headers as any).Authorization = `Bearer ${keycloak.token}`;
  }
  return config;
});

export default api;
