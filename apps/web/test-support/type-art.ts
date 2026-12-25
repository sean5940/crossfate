// 시험 도움 모듈이라 운영 코드가 import 하지 않는다(Product ADR-0051 6절 「시험 진입점」).
//
// 이 모듈은 Node API(`node:fs`·`node:crypto`·`node:child_process`)를 쓴다. `@/test-support` 를 import 하는 파일은 모두 시험이라 운영 번들에 들지 않는다.
// 앱 모듈(저장소·페이지)은 함수 안에서 `await import` 로 가져온다. 부르는 시험 파일의 `vi.mock` 이 먼저 걸려야 하기 때문이다.
//
// 이 파일은 시험 환경을 스스로 만들지 않는다. 화면 진입점(`renderTypeArtScreensForTest`·`ogImageElementForTest`)을 부르는 시험 파일은
// `server-only`(원문과 `@/node_modules/server-only/index.js`), `@/lib/db`(`fixtureDbModule`), `@/node_modules/next/headers.js`(`fixtureHeadersModule`) 등을
// `vi.mock` 으로 바꿔야 한다. 목록은 `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 머리를 따른다.
// 예외는 `ogImageElementForTest` 가 `next/og` 의 `ImageResponse` 를 잠깐 대역으로 바꾸는 것 하나다.
// `legacyTypeArtSha256`·`workingTypeArtSha256`·`fetchPublicAssetForTest` 는 mock 없이 돈다.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { basename, extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { TYPE_KEYS, computeAxes, type TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import type { ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server";
import { vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { LEGACY_TYPE_ART_REV, TYPE_ART_PUBLIC_DIR } from "@/lib/design/type-art";

const execFileAsync = promisify(execFile);

/**
 * 유형 그림을 SVG 로 바꾼 뒤 판의 `ART_VERSION` 이다. 되돌리기 전 커밋 `47c24a633b2aa766ae16383d01034495837b2bb2`(main 에서 이 에픽이 갈라져 나온 커밋)의
 * `apps/web/lib/artVersion.ts` 값을 글자 그대로 옮겼다. 되돌린 뒤의 `ART_VERSION` 이 이 값과 달라야 한다.
 */
export const SVG_ERA_ART_VERSION = "bd99a8e23e";

/**
 * 이 에픽이 고친 화면 코드 파일이다(저장소 루트 기준). TASK-2 가 `FortunePanels.tsx` 나 `app/[locale]/match/[id]/page.tsx` 를 고치면 그 task 가 더한다.
 */
export const TYPE_ART_SCREEN_FILES: readonly string[] = [
  "apps/web/components/TypeArt.tsx",
  "apps/web/components/og/og-type-art.tsx",
  "apps/web/app/[locale]/result/[id]/opengraph-image.tsx",
  "apps/web/app/[locale]/match/[id]/opengraph-image.tsx",
  "apps/web/components/result-layout/ResultBody.tsx",
  "apps/web/components/match/LockedMatchBody.tsx",
  "apps/web/app/[locale]/type/[slug]/page.tsx",
  "apps/web/app/[locale]/match/[id]/page.tsx",
  // 유형 목록의 줄마다 유형 그림을 두면서 더했다(PR #1124).
  "apps/web/components/type-pages/TypeIndexList.tsx",
  // 링크를 받은 사람의 결과 맨 위에 유형 그림을 두면서 더했다(2026-12-25).
  "apps/web/components/recipient/RecipientResultEntry.tsx",
];

/** 저장소 루트다. 이 파일은 `apps/web/test-support/` 에 있다. */
const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const PUBLIC_ROOT = resolve(REPO_ROOT, "apps/web/public");

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

let legacyHashes: ReadonlyMap<string, string> | null = null;

/**
 * 기준 커밋의 그림 폴더 파일 전부(확장자 무관)를 이름 → sha256 으로 낸다. 걸러 내지 않는다.
 * git 호출이 하나라도 실패하면(얕은 checkout 등) 값을 지어내지 않고 던진다. 성공한 결과만 기억한다.
 */
export async function legacyTypeArtSha256(): Promise<ReadonlyMap<string, string>> {
  if (legacyHashes !== null) return legacyHashes;
  const git = (args: string[]) => execFileAsync("git", args, { cwd: REPO_ROOT, encoding: "buffer", maxBuffer: 64 * 1024 * 1024 });
  try {
    const listed = await git(["ls-tree", "-z", "--name-only", LEGACY_TYPE_ART_REV, `${TYPE_ART_PUBLIC_DIR}/`]);
    const names = listed.stdout
      .toString("utf8")
      .split("\0")
      .filter((path) => path !== "")
      .map((path) => basename(path))
      .sort();
    const entries = await Promise.all(
      names.map(async (name): Promise<[string, string]> => {
        const blob = await git(["cat-file", "blob", `${LEGACY_TYPE_ART_REV}:${TYPE_ART_PUBLIC_DIR}/${name}`]);
        return [name, sha256Hex(blob.stdout)];
      }),
    );
    if (entries.length === 0) throw new Error("기준 커밋의 그림 폴더가 비었다");
    legacyHashes = new Map(entries);
    return legacyHashes;
  } catch (cause) {
    throw new Error("legacy type art commit unreachable", { cause });
  }
}

/** 작업 트리의 그림 폴더에 있는 파일 전부(폴더 제외, 확장자 무관)를 이름 순으로 이름 → sha256 으로 낸다. */
export async function workingTypeArtSha256(): Promise<ReadonlyMap<string, string>> {
  const dir = resolve(REPO_ROOT, TYPE_ART_PUBLIC_DIR);
  const names = (await readdir(dir, { withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
  const entries = await Promise.all(
    names.map(async (name): Promise<[string, string]> => [name, sha256Hex(await readFile(resolve(dir, name)))]),
  );
  return new Map(entries);
}

/** 확장자에서 Content-Type 을 고른다. 모르는 확장자는 null 이다. */
const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

/**
 * 쿼리와 해시를 뗀 주소 경로를 `apps/web/public` 에서 찾는다. 파일이 있으면 200, 없거나 public 밖으로 나가면 404 다.
 * 시험에서는 자기 주소 fetch 가 실패하므로 정적 자산 요청을 이 함수로 답한다.
 */
export async function fetchPublicAssetForTest(
  urlPath: string,
): Promise<{ status: number; contentType: string | null; bytes: Uint8Array }> {
  const notFound = { status: 404, contentType: null, bytes: new Uint8Array() };
  const path = urlPath.split(/[?#]/)[0] ?? "";
  const full = resolve(PUBLIC_ROOT, `.${path.startsWith("/") ? path : `/${path}`}`);
  const inside = relative(PUBLIC_ROOT, full);
  if (inside === "" || inside.startsWith("..")) return notFound;
  try {
    if (!(await stat(full)).isFile()) return notFound;
    const bytes = new Uint8Array(await readFile(full));
    return { status: 200, contentType: CONTENT_TYPES[extname(full).toLowerCase()] ?? null, bytes };
  } catch {
    return notFound;
  }
}

/**
 * 픽스처 P1 이다. 원문은 `integration_test/acceptance/epic-20261104/support/fixtures.ts` 의 `P1` 이다.
 * test-support 는 acceptance 폴더를 import 하지 못해 값을 복사했다.
 */
const FIXTURE_P1 = { birthDate: "1990-05-17", birthTime: "08:30", birthPlace: "Seoul", gender: "male", nickname: "별빛테스트" } as const;

let typeInputs: ReadonlyMap<TypeKey, BirthInput> | null = null;

/**
 * 합성 표본 604명을 번호 차례로 돌며 유형마다 처음 나오는 입력을 정한다(결정적). 결과를 기억한다.
 * 유형이 하나라도 빠지면 던진다. 604명이 유형을 다 채우는지는 `timing-sample.ts` 의 시험이 따로 지킨다.
 */
async function typeInputMap(): Promise<ReadonlyMap<TypeKey, BirthInput>> {
  if (typeInputs !== null) return typeInputs;
  const { syntheticSample604 } = await import("./timing-sample");
  const found = new Map<TypeKey, BirthInput>();
  for (const { input } of syntheticSample604()) {
    const { typeKey } = computeAxes(input);
    if (!found.has(typeKey)) found.set(typeKey, input);
  }
  if (found.size !== TYPE_KEYS.length) {
    throw new Error(`합성 표본에서 찾은 유형이 ${found.size}개라 ${TYPE_KEYS.length}개를 채우지 못했다`);
  }
  typeInputs = found;
  return found;
}

async function renderHtml(element: ReactElement): Promise<string> {
  const stream = await renderToReadableStream(element);
  await stream.allReady;
  return new Response(stream).text();
}

/**
 * 그 유형의 결과 화면, 유형 해설 페이지, 그 유형과 픽스처 P1 의 잠긴 궁합 화면을 서버 렌더한 HTML 이다.
 * 호출마다 저장 행을 새로 만든다. 저장소가 파일이면 `apps/web/.data/store.json` 에 생년월일이 쌓이므로 던진다.
 * 세 화면은 쿠키 jar 가 전역이라 차례로 그린다. 결과와 유형 해설은 쿠키 없는 요청으로 그린다.
 */
export async function renderTypeArtScreensForTest(
  typeKey: TypeKey,
  locale: "ko" = "ko",
): Promise<{ result: string; typePage: string; match: string }> {
  const { storeKind } = await import("@/lib/db");
  if (storeKind() === "file") {
    throw new Error("저장소가 파일이다. 부르는 시험이 `@/lib/db` 를 픽스처 DB 로 바꿔야 한다(생년월일이 .data 에 쌓인다)");
  }
  const input = (await typeInputMap()).get(typeKey);
  if (input === undefined) throw new Error(`유형 입력을 찾지 못했다: ${typeKey}`);

  const appLocale: AppLocale = locale;
  const { submitBirthForm } = await import("@/components/start-intent/birth-flow");
  const { saveMatch, saveReading } = await import("@/lib/store");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  const { typePageSlug } = await import("@/server/type-pages/type-page-content");
  const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
  const { lockedMatchPageElement } = await import("./epic-20261104/match");
  const { setFixtureCookieHeader } = await import("./epic-20261104/fixtures");

  const p1 = await submitBirthForm({ locale: appLocale, birth: FIXTURE_P1 });
  const reading = await saveReading(input);
  const match = await saveMatch(reading.id, p1.resultId);

  // submitBirthForm 이 P1 만든 사람 쿠키를 남기므로 지운다.
  setFixtureCookieHeader("");
  const result = await renderHtml(await resultPageElement(appLocale, reading.id));
  setFixtureCookieHeader("");
  const typePage = await renderHtml(
    withI18nProvider(appLocale, await TypePage({ params: Promise.resolve({ locale: appLocale, slug: typePageSlug(typeKey) }) })),
  );
  const matchHtml = await renderHtml(await lockedMatchPageElement(appLocale, match.id));
  return { result, typePage, match: matchHtml };
}

type OgKind = "result" | "match";
type OgRoute = { default: (props: { params: Promise<{ locale: string; id: string }> }) => Promise<unknown> };

const OG_ROUTE_SPECIFIERS: Readonly<Record<OgKind, string>> = {
  result: "@/app/[locale]/result/[id]/opengraph-image",
  match: "@/app/[locale]/match/[id]/opengraph-image",
};

/** `ImageResponse` 대역이 받은 첫 인자다. */
let capturedOgElement: unknown = null;
const ogRoutes = new Map<OgKind, OgRoute>();

/**
 * 라우트를 쿼리 접미 지정자로 불러 별도 모듈 인스턴스를 만든다. 그 동안만 `next/og` 의 `ImageResponse` 를 첫 인자를 모듈 변수에 담아 두는 클래스로 바꾼다.
 * 원래 인스턴스(`fetchOgImageForTest` 가 쓴다)는 진짜 `ImageResponse` 를 그대로 쓴다.
 */
async function ogRoute(kind: OgKind): Promise<OgRoute> {
  const cached = ogRoutes.get(kind);
  if (cached !== undefined) return cached;
  vi.doMock("next/og", () => ({
    ImageResponse: class {
      constructor(element: unknown) {
        capturedOgElement = element;
      }
    },
  }));
  try {
    const specifier = `${OG_ROUTE_SPECIFIERS[kind]}?type-art-og`;
    const route = (await import(/* @vite-ignore */ specifier)) as OgRoute;
    ogRoutes.set(kind, route);
    return route;
  } finally {
    vi.doUnmock("next/og");
  }
}

/**
 * 공유 이미지 라우트가 `ImageResponse` 에 넘기는 JSX 요소를 낸다. 라우트 파일은 고치지 않는다.
 * 호출 동안 `globalThis.fetch` 를 바꿔 `localhost` 의 `/types/` 요청을 `fetchPublicAssetForTest` 로 답한다. 나머지는 원래 fetch 로 넘긴다.
 * 한 번에 하나씩 차례로 부른다. 겹쳐 부르면 바꿔 둔 fetch 와 받아 둔 요소가 서로 섞인다.
 */
export async function ogImageElementForTest(kind: OgKind, id: string): Promise<ReactElement> {
  const route = await ogRoute(kind);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (url.hostname !== "localhost" || !url.pathname.startsWith("/types/")) return originalFetch(input, init);
    const asset = await fetchPublicAssetForTest(url.pathname);
    return new Response(asset.bytes as BodyInit, {
      status: asset.status,
      headers: asset.contentType === null ? {} : { "content-type": asset.contentType },
    });
  }) as typeof fetch;
  capturedOgElement = null;
  try {
    await route.default({ params: Promise.resolve({ locale: "ko", id }) });
  } finally {
    globalThis.fetch = originalFetch;
  }
  if (capturedOgElement === null) throw new Error(`공유 이미지 라우트가 ImageResponse 에 요소를 넘기지 않았다: ${kind} ${id}`);
  return capturedOgElement as ReactElement;
}
