import { proxyRequest } from "../server/proxy.js";

export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const result = await proxyRequest(
    params.get("service") ?? "",
    params.get("path") ?? "",
    params,
    process.env,
  );

  // 204/304 gövde taşıyamaz (OpenSky/AeroDataBox 204 dönebilir).
  const body = result.status === 204 || result.status === 304 ? null : result.body;

  return new Response(body, {
    status: result.status,
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": result.cacheSeconds ? `public, s-maxage=${result.cacheSeconds}` : "no-store",
    },
  });
}
