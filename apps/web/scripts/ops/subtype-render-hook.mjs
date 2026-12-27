// `dump-subtype-regression` 가 평 node 로 궁합·유형 페이지와 공유 그림을 그릴 때 `alias-hook.mjs` 뒤에 끼우는 hook 이다.
// 시험(vitest)은 이 일을 `vi.mock` 으로 하지만 평 node 에는 그런 길이 없어서 같은 대역을 모듈 해석 단계에서 끼운다.
//   - `.tsx` 는 node 가 JSX 를 못 읽어 typescript 로 풀어서 넘긴다.
//   - `server-only`·`next/*`·`@opennextjs/cloudflare` 와 저장소·구매·열기 상태·서버 액션 모듈은 대역 모듈로 바꾼다.
//   - `.ttf` 는 빈 글을 내는 모듈로 바꾼다.
//   - 무료 열기 판정(`server/paid-sale/free-open.ts`)은 끈 값으로 바꾼다. 회귀 시험이 끈 갈래를 보므로(`vi.mock`) 기준도 같은 갈래에서 뽑는다.
// 저장소 대역이 돌려줄 값은 부르는 스크립트가 `globalThis.__subtypeRenderStubs` 에 넣는다. 대역 모듈의 글은 메인 스레드에서 돈다.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const WEB = fileURLToPath(new URL("../../", import.meta.url));

const STUB_PREFIX = "subtype-stub:";

/** 무료 열기 판정 파일(`apps/web` 기준 경로). 상수도 내보내므로 함수만 넘기는 `FILE_STUBS` 에 넣지 않는다. */
const FREE_OPEN_FILE = "server/paid-sale/free-open.ts";

/** 그 파일 대신 대역 모듈을 끼우는 앱 파일(`apps/web` 기준 경로) → 대역 이름. 부르는 쪽이 같은 이름으로 값을 넣는다. */
const FILE_STUBS = {
  "lib/store.ts": "store",
  "lib/db/index.ts": "db",
  "lib/purchase.ts": "purchase",
  "server/open-step/report-view.ts": "report-view",
  "app/actions.ts": "actions",
};

/** 글 그대로 내는 대역 모듈. */
const LITERAL_STUBS = {
  "free-open": "export const FREE_OPEN = false;\nexport function isFreeOpen() { return false; }",
  "server-only": "export {};",
  "@opennextjs/cloudflare": `
export function getCloudflareContext() {
  throw new Error("worker 밖이다");
}
`,
  "next/headers": `
export async function headers() {
  return new Headers({ host: "localhost" });
}
export async function cookies() {
  return { get: () => undefined, getAll: () => [], has: () => false, set() {}, delete() {} };
}
export async function draftMode() {
  return { isEnabled: false };
}
`,
  "next/navigation": `
function fail(name) {
  const error = new Error(name);
  error.digest = name;
  throw error;
}
export function notFound() {
  fail("NEXT_NOT_FOUND");
}
export function redirect(url) {
  fail("NEXT_REDIRECT:" + url);
}
export function permanentRedirect(url) {
  fail("NEXT_REDIRECT:" + url);
}
export function useRouter() {
  return { push() {}, replace() {}, refresh() {}, back() {}, forward() {}, prefetch() {} };
}
export function useSearchParams() {
  return new URLSearchParams();
}
export function usePathname() {
  return "/";
}
export function useParams() {
  return {};
}
export function useSelectedLayoutSegment() {
  return null;
}
export function useSelectedLayoutSegments() {
  return [];
}
`,
  "next/link": `
const { createElement } = globalThis.__subtypeRender;
export default function Link({ href, children, prefetch, scroll, replace, shallow, passHref, legacyBehavior, locale, ...rest }) {
  const target = typeof href === "string" ? href : (href?.pathname ?? "");
  return createElement("a", { href: target, ...rest }, children);
}
export function useLinkStatus() {
  return { pending: false };
}
`,
  "next/image": `
const { createElement } = globalThis.__subtypeRender;
export default function Image({ src, alt, width, height, className, style }) {
  const url = typeof src === "string" ? src : (src?.src ?? "");
  return createElement("img", { src: url, alt, width, height, className, style });
}
`,
  "next/script": "export default function Script() { return null; }",
  "next/dynamic": "export default function dynamic() { return function Dynamic() { return null; }; }",
};

/** 앱 파일 하나가 내보내는 값 이름들. 형 선언은 지워져 없으므로 값 선언만 센다. */
function exportedValueNames(file) {
  const source = readFileSync(file, "utf8");
  const names = new Set();
  for (const match of source.matchAll(/^export\s+(?:async\s+)?function\s*\*?\s*(\w+)/gm)) names.add(match[1]);
  for (const match of source.matchAll(/^export\s+(?:const|let|var)\s+(\w+)/gm)) names.add(match[1]);
  for (const match of source.matchAll(/^export\s+class\s+(\w+)/gm)) names.add(match[1]);
  for (const match of source.matchAll(/^export\s*\{([^}]*)\}/gm)) {
    for (const part of match[1].split(",")) {
      const item = part.trim();
      if (item === "" || item.startsWith("type ")) continue;
      const alias = item.split(/\s+as\s+/);
      names.add((alias[1] ?? alias[0]).trim());
    }
  }
  return [...names];
}

/**
 * 앱 파일 대역은 값 이름마다 부를 때 `globalThis.__subtypeRenderStubs[대역][이름]` 을 찾아 넘기고 없으면 던진다.
 * 모듈을 읽은 뒤에 값이 들어와도 되도록 부르는 때 찾는다. 함수만 내보내는 파일에만 쓴다.
 */
function appFileStubSource(stubName, file) {
  const lines = [];
  for (const name of exportedValueNames(file)) {
    lines.push(
      `export function ${name}(...args) {`,
      `  const impl = globalThis.__subtypeRenderStubs?.[${JSON.stringify(stubName)}]?.[${JSON.stringify(name)}];`,
      `  if (impl === undefined) throw new Error(${JSON.stringify(`${stubName} 대역에 ${name} 값이 없다`)});`,
      `  return impl(...args);`,
      `}`,
    );
  }
  return lines.join("\n");
}

const appFileOfStub = new Map();

export async function resolve(specifier, context, next) {
  if (specifier in LITERAL_STUBS) return { url: `${STUB_PREFIX}${specifier}`, shortCircuit: true };

  // 대역 모듈 안의 맨 이름 import 는 이 파일 기준으로 푼다.
  const parent = context.parentURL?.startsWith(STUB_PREFIX) ? { ...context, parentURL: import.meta.url } : context;

  // `next/og` 같은 확장자 없는 `next/*` 는 node 가 못 푼다. 패키지 파일로 직접 풀어 준다.
  if (specifier.startsWith("next/")) {
    return { url: pathToFileURL(require.resolve(specifier)).href, shortCircuit: true };
  }

  const resolved = await next(specifier, parent);
  if (resolved.url.startsWith("file:")) {
    const relative = path.relative(WEB, fileURLToPath(resolved.url)).split(path.sep).join("/");
    if (relative === FREE_OPEN_FILE) return { url: `${STUB_PREFIX}free-open`, shortCircuit: true };
    const stubName = FILE_STUBS[relative];
    if (stubName !== undefined) {
      appFileOfStub.set(stubName, fileURLToPath(resolved.url));
      return { url: `${STUB_PREFIX}${stubName}`, shortCircuit: true };
    }
  }
  return resolved;
}

export async function load(url, context, next) {
  if (url.startsWith(STUB_PREFIX)) {
    const name = url.slice(STUB_PREFIX.length);
    const literal = LITERAL_STUBS[name];
    if (literal !== undefined) return { format: "module", source: literal, shortCircuit: true };
    const file = appFileOfStub.get(name);
    if (file === undefined) throw new Error(`알 수 없는 대역 모듈: ${name}`);
    return { format: "module", source: appFileStubSource(name, file), shortCircuit: true };
  }
  // 글꼴은 번들러만 바이트로 바꾼다. 빈 글을 주면 `og-fonts` 가 저장소 파일을 읽는다.
  if (url.startsWith("file:") && url.endsWith(".ttf")) {
    return { format: "module", source: `export default "";`, shortCircuit: true };
  }
  if (url.startsWith("file:") && url.endsWith(".css")) {
    return { format: "module", source: "export default {};", shortCircuit: true };
  }
  if (url.startsWith("file:") && url.endsWith(".tsx")) {
    const ts = require("typescript");
    const file = fileURLToPath(url);
    const out = ts.transpileModule(readFileSync(file, "utf8"), {
      fileName: file,
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: out.outputText, shortCircuit: true };
  }
  return next(url, context);
}
