import axios from "axios";

const airportApi = axios.create({
  baseURL: import.meta.env.VITE_AERODATABOX_API_BASE,
  headers: {
    "X-RapidAPI-Key": import.meta.env.VITE_RAPIDAPI_KEY,
    "X-RapidAPI-Host": "aerodatabox.p.rapidapi.com",
  },
});

export default airportApi;
