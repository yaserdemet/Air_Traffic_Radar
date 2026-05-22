import axios from "axios";

const weatherApi = axios.create({
  baseURL: import.meta.env.VITE_OPENWEATHER_API_BASE,
  params: {
    appid: import.meta.env.VITE_OPENWEATHER_API,
    units: "metric", // celsius için
    lang: "tr",      // türkçe açıklama
  },
});

export default weatherApi;
