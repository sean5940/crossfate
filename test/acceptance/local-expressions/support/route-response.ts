/**
 * 언어 진입 응답에서 이동 위치·쿠키·신호·대체 언어 링크를 읽는 도우미다. 앱 모듈을 불러오지 않는다.
 */

import { expect } from "vitest";

import baseline from "../fixtures/baseline.json";

export interface BaselineResponse {
  status: number;
  location: string | null;
}

/** 이 에픽 전 main 에서 잰 응답이다. 잰 방법은 impl/TASK-0a.md 의 확인 표에 있다. */
export const BASELINE: Readonly<Record<"/" | "/ja" | "/ja/omikuji", BaselineResponse>> = baseline;

const BASE = "https://example.test";

/** 통과(`"pass"`)면 assertion 실패다. */
export function asResponse(response: Response | "pass", what: string): Response {
  expect(response instanceof Response, `${what}: 이동 응답`).toBe(true);
  return response as Response;
}

export function locationOf(response: Response, what: string): URL {
  const location = response.headers.get("location");
  expect(location, `${what}: Location 머리`).not.toBeNull();
  return new URL(location ?? "", BASE);
}

export function firstSegment(pathname: string): string {
  return pathname.split("/")[1] ?? "";
}

export function varyTokens(response: Response): string[] {
  return (response.headers.get("vary") ?? "").split(",").map((token) => token.trim().toLowerCase());
}

export interface ParsedSetCookie {
  name: string;
  value: string;
  /** 이름은 소문자다. 값이 없는 속성은 빈 문자열이다. */
  attributes: Readonly<Record<string, string>>;
}

export function setCookiesOf(response: Response, name: string): ParsedSetCookie[] {
  return response.headers.getSetCookie().map(parseSetCookie).filter((cookie) => cookie.name === name);
}

function parseSetCookie(line: string): ParsedSetCookie {
  const [pair = "", ...rest] = line.split(";").map((part) => part.trim());
  const at = pair.indexOf("=");
  const attributes: Record<string, string> = {};
  for (const part of rest) {
    const eq = part.indexOf("=");
    attributes[(eq < 0 ? part : part.slice(0, eq)).toLowerCase()] = eq < 0 ? "" : part.slice(eq + 1);
  }
  return { name: pair.slice(0, at), value: pair.slice(at + 1), attributes };
}

/** 응답이 준 쿠키를 다음 요청에 싣는 작은 쿠키 통이다. 만료가 지난 쿠키는 버리고 세션 쿠키는 새 세션에서 버린다. */
export class CookieJar {
  private readonly kept = new Map<string, { value: string; persistent: boolean }>();

  store(response: Response): void {
    for (const line of response.headers.getSetCookie()) {
      const { name, value, attributes } = parseSetCookie(line);
      const maxAge = attributes["max-age"];
      const expires = attributes.expires;
      const left = maxAge !== undefined ? Number(maxAge) : expires !== undefined ? Date.parse(expires) - Date.now() : null;
      if (left !== null && left <= 0) this.kept.delete(name);
      else this.kept.set(name, { value, persistent: left !== null });
    }
  }

  startNewSession(): void {
    for (const [name, cookie] of this.kept) if (!cookie.persistent) this.kept.delete(name);
  }

  get(name: string): string | null {
    return this.kept.get(name)?.value ?? null;
  }

  /** 담긴 것이 없으면 null 이다. */
  header(): string | null {
    return this.kept.size === 0 ? null : Array.from(this.kept, ([name, { value }]) => `${name}=${value}`).join("; ");
  }
}

function attributeOf(tag: string, name: string): string | null {
  const match = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(tag);
  return match ? (match[1] ?? match[2] ?? "") : null;
}

/** HTML 에 실린 언어 신호 meta 의 content 전부다. */
export function signalMetas(html: string): string[] {
  return (html.match(/<meta\b[^>]*>/gi) ?? [])
    .filter((tag) => attributeOf(tag, "name") === "cf-locale-signal")
    .map((tag) => attributeOf(tag, "content") ?? "");
}

/** `<link rel="alternate" hreflang>` 전부다. `hreflang` 은 소문자로 바꾼다. */
export function alternateLinks(html: string): { hreflang: string; href: string }[] {
  return (html.match(/<link\b[^>]*>/gi) ?? []).flatMap((tag) => {
    const hreflang = attributeOf(tag, "hreflang");
    if (attributeOf(tag, "rel")?.toLowerCase() !== "alternate" || hreflang === null) return [];
    return [{ hreflang: hreflang.toLowerCase(), href: attributeOf(tag, "href") ?? "" }];
  });
}
