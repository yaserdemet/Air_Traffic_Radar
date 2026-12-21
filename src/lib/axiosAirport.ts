import axios from "axios";

const airportApi = axios.create({
  baseURL: "/proxy/aerodatabox",
  timeout: 20000,
});

export default airportApi;
