import airportApi from "@/lib/axiosAirport";

type CodeType = "iata" | "icao";

const airport = (codeType: CodeType, code: string) =>
  `airports/${codeType}/${encodeURIComponent(code)}`;

export const getAirportByCode = async (codeType: CodeType, code: string) =>
  (await airportApi.get(airport(codeType, code))).data;

export const getRunwayInfo = async (codeType: CodeType, code: string) =>
  (await airportApi.get(`${airport(codeType, code)}/runways`)).data;

export const getFlightofAerodome = async (codeType: CodeType, code: string) =>
  (await airportApi.get(`flights/${airport(codeType, code)}`)).data;

export const getNearAirport = async (codeType: CodeType, codeFrom: string, codeTo: string) =>
  (
    await airportApi.get(
      `${airport(codeType, codeFrom)}/distance-time/${encodeURIComponent(codeTo)}`,
    )
  ).data;
