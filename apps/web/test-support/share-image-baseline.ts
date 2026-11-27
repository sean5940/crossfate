// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 공유 그림 응답 바이트의 sha256 기준 파일(`share-image-baseline.json`)을 읽고 쓰고 견준다(ADR-0053 2.4).
// 해시는 글꼴·렌더러 판·CPU 아키텍처가 같을 때만 같아서 고정 Docker 이미지 안에서만 뽑는다.
// `dump-share-image-baseline` 스크립트가 Node 로 직접 읽으므로 정적 import 는 node 내장 모듈뿐이다.
// 무거운 모듈(렌더러·픽스처)은 `dumpShareImageBaseline` 안에서 동적으로 가져온다(스크립트가 모듈 해석 hook 을 건 뒤에 읽힌다).
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** 기준 파일 경로(저장소 뿌리 기준). */
export const SHARE_IMAGE_BASELINE_PATH: string = "apps/web/test-support/__fixtures__/share-image-baseline.json";

/** 컨테이너 안에서 뽑는 스크립트가 고정 이미지(`이름@digest`)를 넘기는 환경 변수 이름이다. */
const IMAGE_ENV_NAME = "SHARE_IMAGE_BASELINE_IMAGE";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

export interface ShareImageBaseline {
  image: { name: string; digest: string };
  nodeVersion: string;
  /** `/etc/os-release` 의 `PRETTY_NAME` 이다. */
  os: string;
  platform: string;
  arch: string;
  /** 키는 `personal.<픽스처 id>.<로캘>`·`compat.<짝 id>.<로캘>` 이고 값은 응답 바이트의 sha256(16진수)이다. */
  hashes: Readonly<Record<string, string>>;
}

export interface ShareImageEnv {
  /** 고정 이미지 `이름@digest` 다. 컨테이너 밖이면 null 이다. */
  image: string | null;
  nodeVersion: string;
  platform: string;
  arch: string;
}

export function readShareImageBaseline(): ShareImageBaseline {
  return JSON.parse(readFileSync(resolve(REPO_ROOT, SHARE_IMAGE_BASELINE_PATH), "utf8")) as ShareImageBaseline;
}

/** 지금 실행 환경이다. 이미지는 환경 변수 `SHARE_IMAGE_BASELINE_IMAGE` 에서 읽고 없으면 null 이다. */
export function currentShareImageEnv(env: Readonly<Record<string, string | undefined>> = process.env): ShareImageEnv {
  return {
    image: env[IMAGE_ENV_NAME] ?? null,
    nodeVersion: process.versions.node,
    platform: process.platform,
    arch: process.arch,
  };
}

/** 이미지·Node 판·플랫폼·아키텍처 네 값이 모두 기준 파일과 같을 때만 참이다. 하나라도 다르면 해시를 견주지 않는다. */
export function shareImageEnvMatches(baseline: ShareImageBaseline, env: ShareImageEnv): boolean {
  return (
    env.image === `${baseline.image.name}@${baseline.image.digest}` &&
    env.nodeVersion === baseline.nodeVersion &&
    env.platform === baseline.platform &&
    env.arch === baseline.arch
  );
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
        .map(([key, inner]) => [key, sortKeys(inner)]),
    );
  }
  return value;
}

/** 기준 파일에 쓰는 글이다. 키는 모든 깊이에서 정렬하고 들여쓰기는 2칸이며 끝에 개행을 붙인다. */
export function serializeShareImageBaseline(baseline: ShareImageBaseline): string {
  return `${JSON.stringify(sortKeys(baseline), null, 2)}\n`;
}

/** 뽑는 일에 필요한 바깥 값이다. 시험이 대신 넘긴다. */
export interface ShareImageDumpDeps {
  env?: Readonly<Record<string, string | undefined>>;
  platform?: string;
  /** 컨테이너 안인지(`/.dockerenv` 가 있는지)다. */
  inContainer?: () => boolean;
  /** `/etc/os-release` 의 글이다. */
  osRelease?: () => string;
  /** 키가 `personal.<id>.<로캘>`·`compat.<id>.<로캘>` 인 해시 목록이다. */
  hashes?: () => Promise<Record<string, string>>;
}

const IMAGE_PATTERN = /^(.+)@(sha256:[0-9a-f]{64})$/;

function osNameOf(osRelease: string): string {
  const line = osRelease.split("\n").find((entry) => entry.startsWith("PRETTY_NAME="));
  if (line === undefined) throw new Error("/etc/os-release 에 PRETTY_NAME 이 없다.");
  return line.slice("PRETTY_NAME=".length).replace(/^"|"$/g, "");
}

/** 픽스처 id 와 로캘마다 공유 그림 응답 바이트의 sha256 을 뽑는다. 개인은 `personal.<id>.<로캘>`, 궁합은 `compat.<id>.<로캘>` 키다. */
async function renderHashes(): Promise<Record<string, string>> {
  const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("./subtype-sample.ts");
  const { REGRESSION_LOCALES } = await import("./judgment-regression.ts");
  const { plainNodeRenderer } = await import("../scripts/ops/subtype-plain-renderer.ts");
  const fixtures = await subtypeKindFixtures();
  const renderer = await plainNodeRenderer(fixtures, SUBTYPE_REGRESSION_PAIRS);

  const hashes: Record<string, string> = {};
  for (const fixture of fixtures) {
    for (const locale of REGRESSION_LOCALES) {
      hashes[`personal.${fixture.id}.${locale}`] = await renderer.personalShareImageSha256(fixture.id, locale);
    }
  }
  for (const pair of SUBTYPE_REGRESSION_PAIRS) {
    for (const locale of REGRESSION_LOCALES) {
      const { shareImageSha256 } = await renderer.compat(pair, locale);
      if (shareImageSha256 === undefined) throw new Error(`궁합 ${pair.id} ${locale} 의 공유 그림 해시를 렌더러가 내지 않았다.`);
      hashes[`compat.${pair.id}.${locale}`] = shareImageSha256;
    }
  }
  return hashes;
}

/**
 * 고정 이미지 컨테이너 안에서만 기준 파일에 쓸 글을 만든다. 환경 변수 `SHARE_IMAGE_BASELINE_IMAGE` 가 없거나
 * `/.dockerenv` 가 없거나 플랫폼이 `linux` 가 아니면 던진다. 컨테이너 밖에서 뽑은 해시는 기준이 될 수 없기 때문이다.
 */
export async function dumpShareImageBaseline(deps: ShareImageDumpDeps = {}): Promise<string> {
  const {
    env = process.env,
    platform = process.platform,
    inContainer = () => existsSync("/.dockerenv"),
    osRelease = () => readFileSync("/etc/os-release", "utf8"),
    hashes = renderHashes,
  } = deps;

  const image = env[IMAGE_ENV_NAME];
  if (image === undefined) throw new Error(`환경 변수 ${IMAGE_ENV_NAME} 가 없다. 고정 이미지 컨테이너 안에서만 뽑는다.`);
  if (!inContainer()) throw new Error("컨테이너 안이 아니다(/.dockerenv 가 없다). 고정 이미지 컨테이너 안에서만 뽑는다.");
  if (platform !== "linux") throw new Error(`플랫폼이 linux 가 아니다(${platform}). 고정 이미지 컨테이너 안에서만 뽑는다.`);
  const match = IMAGE_PATTERN.exec(image);
  if (match === null) throw new Error(`${IMAGE_ENV_NAME} 가 이름@sha256:<64자 16진수> 꼴이 아니다: ${image}`);

  return serializeShareImageBaseline({
    image: { name: match[1]!, digest: match[2]! },
    nodeVersion: process.versions.node,
    os: osNameOf(osRelease()),
    platform,
    arch: process.arch,
    hashes: await hashes(),
  });
}
