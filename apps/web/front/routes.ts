/** `routes.json` 의 꼴과 Cloudflare Route 가 주소를 고르는 규칙이다. Route 를 붙이는 코드는 저장소에 두지 않는다. */
import { isSupportedLocale } from "../i18n/config";

/** 아이디나 결과가 드는 길이라 앞단을 지나지 않게 하는 첫 마디다. */
export const PRIVATE_SEGMENTS: readonly string[] = ["match", "result", "invite", "group", "bell", "wish", "checkout", "api", "_next", "_snap"];

/** 3단계에서 손님이 없는 길로 먼저 재는 자리다. `/api` 가운데 이것만 연다. */
export const PROBE_PATTERN = "/api/front-probe*";

/** 끝의 `*` 는 아무 글자나, 없으면 글자까지 같은 주소만 맞는다. 유입 표시가 붙은 주소는 `*` 가 있어야 맞는다. */
export function routeMatches(pattern: string, pathAndQuery: string): boolean {
  return pattern.endsWith("*") ? pathAndQuery.startsWith(pattern.slice(0, -1)) : pathAndQuery === pattern;
}

/** 언어 접두어를 뗀 첫 마디가 개인 길에 닿는지 본다. `/m*` 처럼 앞부분만 적은 것도 잡는다. */
function touchesPrivate(pattern: string): boolean {
  const open = pattern.endsWith("*");
  const parts = (open ? pattern.slice(0, -1) : pattern).split("/").slice(1);
  const rest = isSupportedLocale(parts[0] ?? "") ? parts.slice(1) : parts;
  const head = rest[0] ?? "";
  if (rest.length > 1 || !open) return PRIVATE_SEGMENTS.includes(head);
  return PRIVATE_SEGMENTS.some((segment) => segment.startsWith(head));
}

/** 붙이면 안 되는 까닭을 모은다. `assets` 는 정적 파일의 주소다. 빈 목록이면 붙여도 된다. */
export function routeProblems(patterns: readonly string[], assets: readonly string[]): string[] {
  const problems: string[] = [];
  for (const pattern of patterns) {
    if (!/^\/[a-z0-9/-]*\*?$/.test(pattern)) problems.push(`${pattern}: 꼴이 틀리다`);
    if (/\/\*$/.test(pattern)) problems.push(`${pattern}: 끝을 /* 로 적지 않는다. /x* 와 함께 걸면 한쪽만 이긴다`);
    if (pattern !== PROBE_PATTERN && touchesPrivate(pattern)) problems.push(`${pattern}: 개인 길에 닿는다`);
    const asset = assets.find((path) => routeMatches(pattern, path));
    if (asset) problems.push(`${pattern}: 정적 파일 ${asset} 이 걸린다`);
  }
  if (new Set(patterns).size !== patterns.length) problems.push("같은 길을 두 번 적었다");
  return problems;
}
