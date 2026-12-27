/**
 * 앞단을 지난 요청과 지나지 않은 요청이 뒤에 똑같이 닿는지 견주는 답이다.
 * 보낸 사람의 요청에서 있고 없음만 돌려준다. 접속 주소와 쿠키 값은 싣지 않는다.
 */

export const PROBE_BODY_LIMIT = 10_000;

export interface FrontProbe {
  method: string;
  country: string | null;
  headerCountry: string | null;
  accessCountry: string | null;
  hasIp: boolean;
  colo: string | null;
  acceptLanguage: string | null;
  cookieNames: string[];
  userAgent: string | null;
  hasBotInfo: boolean;
  url: string;
  bodyBytes: number | null;
}

type Cf = { country?: unknown; colo?: unknown; botManagement?: unknown; verifiedBotCategory?: unknown } | null | undefined;

const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);

export function frontProbeOf(request: Request, cf: Cf, bodyBytes: number | null): FrontProbe {
  const { headers } = request;
  return {
    method: request.method,
    country: text(cf?.country),
    headerCountry: headers.get("cf-ipcountry"),
    accessCountry: headers.get("x-crossfate-access-country"),
    hasIp: text(headers.get("cf-connecting-ip")) !== null,
    colo: text(cf?.colo),
    acceptLanguage: headers.get("accept-language"),
    cookieNames: (headers.get("cookie") ?? "")
      .split(";")
      .map((pair) => pair.split("=")[0]?.trim() ?? "")
      .filter((name) => name !== "")
      .sort(),
    userAgent: headers.get("user-agent"),
    hasBotInfo: cf?.botManagement !== undefined || cf?.verifiedBotCategory !== undefined,
    url: request.url,
    bodyBytes,
  };
}
