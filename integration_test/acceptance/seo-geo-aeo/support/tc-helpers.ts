/**
 * 인수 테스트 파일들이 함께 쓰는 도우미.
 * 스텁이나 구현을 부르는 호출은 `attempt` 로 감싸 예외를 값으로 받는다.
 * 그래야 스텁 위에서 예외가 아니라 assertion 실패로 빨개진다.
 */

import { JSDOM } from "jsdom";
import { vi } from "vitest";

import type { SeoRecords } from "@/server/seo-ops/records";

import { absoluteModulePath } from "../../open-to-unlock/support/page-env";
import { firstCommitOf } from "../fixtures/records";
import { LAYOUT_MODULE, pageCall, renderUrl } from "./page-call";

export type Attempt<T> = { ok: true; value: T; error: null } | { ok: false; value: null; error: unknown };

/** 동기·비동기 호출을 모두 받아 예외를 `{ ok: false, error }` 로 바꾼다. */
export async function attempt<T>(run: () => T | Promise<T>): Promise<Attempt<T>> {
  try {
    return { ok: true, value: await run(), error: null };
  } catch (error) {
    return { ok: false, value: null, error };
  }
}

/** 실패 메시지에 붙일 짧은 오류 설명이다. */
export function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

export interface ParsedXml {
  ok: boolean;
  rootName: string;
  rootNamespace: string;
  doc: Document | null;
}

/** XML 글을 jsdom XML 파서로 읽는다. 읽기에 실패하면 `ok` 가 거짓이다. */
export function parseXml(xml: string): ParsedXml {
  try {
    const dom = new JSDOM(xml, { contentType: "text/xml" });
    const root = dom.window.document.documentElement;
    return { ok: true, rootName: root.localName, rootNamespace: root.namespaceURI ?? "", doc: dom.window.document };
  } catch {
    return { ok: false, rootName: "", rootNamespace: "", doc: null };
  }
}

/** 사이트맵 XML 의 `url > loc` 값을 문서 순서대로 낸다. 읽기에 실패하면 빈 배열이다. */
export function locsOf(xml: string): string[] {
  const { doc } = parseXml(xml);
  if (doc === null) return [];
  return [...doc.querySelectorAll("url > loc")].map((node) => node.textContent ?? "");
}

/** `loc` 마다 `lastmod` 값을 낸다. `lastmod` 가 없으면 null 이다. */
export function lastmodOf(xml: string): Map<string, string | null> {
  const out = new Map<string, string | null>();
  const { doc } = parseXml(xml);
  if (doc === null) return out;
  for (const url of doc.querySelectorAll("url")) {
    const loc = url.querySelector("loc")?.textContent ?? "";
    out.set(loc, url.querySelector("lastmod")?.textContent ?? null);
  }
  return out;
}

export interface MdLink {
  title: string;
  url: string;
}

/** `- [글](주소)` 줄을 문서 순서대로 모은다. */
export function mdLinks(text: string): MdLink[] {
  const links: MdLink[] = [];
  for (const line of text.split("\n")) {
    const match = /^- \[(.*)\]\((\S+)\)\s*$/.exec(line);
    if (match) links.push({ title: match[1] ?? "", url: match[2] ?? "" });
  }
  return links;
}

/** 환경값을 정한다. 값이 undefined 면 비운다. 끝에서 `vi.unstubAllEnvs()` 로 되돌린다. */
export function stubEnvs(values: Readonly<Record<string, string | undefined>>): void {
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) vi.stubEnv(key, undefined as unknown as string);
    else vi.stubEnv(key, value);
  }
}

export interface Meta {
  robots?: unknown;
  alternates?: { canonical?: unknown; languages?: Record<string, unknown> };
  verification?: { google?: unknown; other?: Record<string, unknown> };
  [key: string]: unknown;
}

type MetaModule = {
  generateMetadata?: (props: { params: Promise<unknown>; searchParams: Promise<unknown> }) => Promise<Meta> | Meta;
  metadata?: Meta;
};

async function metaFromModule(modulePath: string, params: unknown, searchParams: Record<string, string>): Promise<Meta> {
  const mod = (await import(/* @vite-ignore */ absoluteModulePath(modulePath))) as MetaModule;
  if (mod.generateMetadata) {
    return await mod.generateMetadata({ params: Promise.resolve(params), searchParams: Promise.resolve(searchParams) });
  }
  return mod.metadata ?? {};
}

/** 주소를 맡는 페이지 모듈의 메타데이터를 얻는다. `generateMetadata` 가 없으면 `metadata` 를 낸다. */
export async function metadataOf(url: string, searchParams: Record<string, string> = {}): Promise<Meta> {
  const { module, params } = pageCall(url);
  return metaFromModule(module, params, searchParams);
}

/** `[locale]` 레이아웃의 메타데이터를 얻는다. */
export async function layoutMetadataOf(locale: string): Promise<Meta> {
  return metaFromModule(LAYOUT_MODULE, { locale }, {});
}

/** 메타 `robots` 값이 색인을 막는지 본다(`index: false` 이거나 `noindex` 를 담는다). */
export function blocksIndex(robots: unknown): boolean {
  if (robots === undefined || robots === null) return false;
  if (typeof robots === "string") return robots.includes("noindex");
  if (typeof robots === "object" && (robots as { index?: unknown }).index === false) return true;
  return JSON.stringify(robots).includes("noindex");
}

/** 집합이 같은지 비교하고 다르면 차이를 글로 낸다. 같으면 빈 문자열이다. */
export function setDiff(actual: readonly string[], expected: readonly string[]): string {
  const a = new Set(actual);
  const e = new Set(expected);
  const missing = [...e].filter((x) => !a.has(x));
  const extra = [...a].filter((x) => !e.has(x));
  if (missing.length === 0 && extra.length === 0) return "";
  return `빠짐 ${missing.length}건 ${missing.slice(0, 3).join(", ")} / 남음 ${extra.length}건 ${extra.slice(0, 3).join(", ")}`;
}

/** HTML 의 JSON-LD 스크립트 원문을 문서 순서대로 낸다. 파싱하지 않는다. */
export function jsonLdRaws(html: string): string[] {
  const dom = new JSDOM(html);
  const raws = [...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].map((node) => node.textContent ?? "");
  dom.window.close();
  return raws;
}

/** JSON-LD 원문 가운데 파싱되는 것만 객체로 낸다. 객체가 아닌 값과 파싱 실패는 건너뛴다. */
export function jsonLdValues(html: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  for (const raw of jsonLdRaws(html)) {
    try {
      const value = JSON.parse(raw) as unknown;
      if (value !== null && typeof value === "object") out.push(value as Record<string, unknown>);
    } catch {
      // 파싱 실패 블록은 호출한 쪽이 jsonLdRaws 로 따로 센다.
    }
  }
  return out;
}

/** 첫 `h1` 의 앞뒤 공백을 다듬은 텍스트다. 없으면 빈 문자열이다. */
export function firstH1Text(html: string): string {
  const dom = new JSDOM(html);
  const text = dom.window.document.querySelector("h1")?.textContent?.trim() ?? "";
  dom.window.close();
  return text;
}

/** 선택자에 맞는 요소의 앞뒤 공백을 다듬은 텍스트 목록이다. */
export function textsOf(html: string, selector: string): string[] {
  const dom = new JSDOM(html);
  const texts = [...dom.window.document.querySelectorAll(selector)].map((node) => (node.textContent ?? "").trim());
  dom.window.close();
  return texts;
}

export interface RenderOutcome {
  /** ok: 렌더 성공, not_found: 404, error: 그 밖의 예외 */
  state: "ok" | "not_found" | "error";
  html: string;
  error: string;
}

/** 주소를 렌더해 성공·404·예외를 값으로 낸다. 호출 쪽이 `state` 로 단언하면 예외도 assertion 실패가 된다. */
export async function renderOutcome(url: string): Promise<RenderOutcome> {
  const page = await attempt(() => renderUrl(url));
  if (!page.ok) return { state: "error", html: "", error: errorText(page.error) };
  if (page.value.html === null) return { state: "not_found", html: "", error: "" };
  return { state: "ok", html: page.value.html, error: "" };
}

/** 사이트맵 항목의 주소 목록이다. 호출에 실패하면 빈 배열이다. */
export async function sitemapLocs(): Promise<string[]> {
  const entries = await attempt(async () => (await import("@/app/sitemap")).default() as { url: string }[]);
  return entries.ok ? entries.value.map((e) => e.url) : [];
}

/** llms.txt 응답 본문이다. 호출에 실패하거나 200 이 아니면 빈 문자열이다. */
export async function llmsBody(): Promise<string> {
  const res = await attempt(async () => (await import("@/app/llms.txt/route")).GET());
  if (!res.ok || res.value.status !== 200) return "";
  return res.value.text();
}

/** 블록의 `@type` 문자열이다. 없으면 빈 문자열이다. */
export function blockType(block: Record<string, unknown>): string {
  const type = block["@type"];
  return typeof type === "string" ? type : "";
}

export type RecordStage = "baseline" | "deployed" | "judged";

export type EditableRecords = { -readonly [K in keyof SeoRecords]: SeoRecords[K] extends readonly (infer U)[] ? U[] : SeoRecords[K] };

/** 운영 기록을 복사한 뒤 `change` 로 한 곳만 바꾼 사본을 낸다. 원본은 그대로다. */
export function mutate(base: SeoRecords, change: (copy: EditableRecords) => void): SeoRecords {
  const copy = structuredClone(base) as EditableRecords;
  change(copy);
  return copy;
}

export interface ProblemView {
  ac: string;
  file: string;
  message: string;
}

/** 기록 검사기를 불러 문제 목록을 값으로 낸다. 스텁이나 구현이 던지면 `ok` 가 거짓이다. */
export async function problemsOf(records: SeoRecords, stage: RecordStage): Promise<Attempt<ProblemView[]>> {
  return attempt(async () => {
    const mod = await import("@/server/seo-ops/records");
    const found = mod.checkSeoRecords(records, { stage: stage as never, firstCommitOf });
    return found.map((p) => ({ ac: p.ac, file: (p as { file?: string }).file ?? "", message: p.message }));
  });
}

export interface RecordVariant {
  name: string;
  stage: RecordStage;
  records: SeoRecords;
  ac: string;
  /** 참이면 그 AC 의 문제가 하나 이상이어야 하고 거짓(대조군)이면 0건이어야 한다. */
  expectProblem: boolean;
  files?: readonly string[];
  messageIncludes?: readonly string[];
}

/** 변형마다 기대와 어긋난 점을 글로 모은다. 어긋남이 없으면 빈 배열이다. */
export async function recordMisses(variants: readonly RecordVariant[]): Promise<string[]> {
  const misses: string[] = [];
  for (const v of variants) {
    const result = await problemsOf(v.records, v.stage);
    if (!result.ok) {
      misses.push(`${v.name} [${v.stage}]: 검사기 호출 실패 ${errorText(result.error)}`);
      continue;
    }
    const mine = result.value.filter((p) => p.ac === v.ac);
    if (!v.expectProblem) {
      if (mine.length > 0) misses.push(`${v.name} [${v.stage}]: 대조군인데 ${v.ac} 문제 ${mine.length}건`);
      continue;
    }
    if (mine.length === 0) {
      misses.push(`${v.name} [${v.stage}]: ${v.ac} 문제 0건`);
      continue;
    }
    if (v.files && !mine.some((p) => v.files?.includes(p.file))) misses.push(`${v.name} [${v.stage}]: file 이 ${v.files.join("·")} 가 아님(${mine.map((p) => p.file).join(",")})`);
    for (const part of v.messageIncludes ?? []) {
      if (!mine.some((p) => p.message.includes(part))) misses.push(`${v.name} [${v.stage}]: 문제 문장에 ${part} 없음`);
    }
  }
  return misses;
}
