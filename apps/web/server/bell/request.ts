/** 종과 소원지의 POST 가 함께 쓰는 문지기와 JSON 응답이다. */

export function json(status: number, body: object): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

/** 다른 사이트의 화면이 방문자 대신 누르지 못하게 우리 화면에서 온 JSON 요청만 받는다. */
export function refusal(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return json(403, { code: "forbidden" });
  const type = (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  return type === "application/json" ? null : json(415, { code: "unsupported_media_type" });
}
