// 운영 CLI 를 `node <스크립트>.ts` 로 직접 돌릴 때 끼우는 모듈 해석 hook 이다.
// 등록표·문구 모듈은 Next 번들러 계보라 `@/` 별칭, 확장자 없는 상대 import, 속성 없는 JSON import 를 쓴다.
// 순수 node 는 이 셋을 못 풀어 `Cannot find package '@/i18n'` 으로 멈췄다(2026-11-02 TC-seo-geo-aeo-058).
// 등록은 seo-english-smoke.ts 가 직접 실행될 때만 한다. 시험(vitest)은 자기 해석기를 쓰므로 거치지 않는다.
import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WEB = fileURLToPath(new URL("../../", import.meta.url));
const EXTS = [".ts", ".tsx", ".js", ".mjs", "/index.ts", "/index.tsx"];

function tryFile(p) {
  if (existsSync(p) && statSync(p).isFile()) return p;
  for (const e of EXTS) if (existsSync(p + e)) return p + e;
  return null;
}

export async function resolve(specifier, context, next) {
  let base = null;
  if (specifier.startsWith("@/")) base = path.join(WEB, specifier.slice(2));
  else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  }
  if (base) {
    const file = tryFile(base);
    if (file) return next(pathToFileURL(file).href, context);
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url.startsWith("file:") && url.endsWith(".json")) {
    return { format: "json", source: await readFile(fileURLToPath(url), "utf8"), shortCircuit: true };
  }
  // node 는 타입만 지우고 JSX 는 읽지 못한다. 공유 그림이 화면과 같은 SVG 부품을 쓰게 여기서 바꿔 준다.
  if (url.startsWith("file:") && url.endsWith(".tsx")) {
    const { default: ts } = await import("typescript");
    const source = await readFile(fileURLToPath(url), "utf8");
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  }
  return next(url, context);
}
