import axios from "axios";

// OpenSky: kimlik doğrulama sunucu tarafında yapılır (server/proxy.ts).
const api = axios.create({
  baseURL: "/proxy/opensky",
  timeout: 20000,
});

export default api;
