/**
 * 서버 묶음에 여러 벌 실린 글을 한 벌로 모은다. `opennextjs-cloudflare build` 바로 뒤에 돈다(package.json 의 cf:build).
 *
 * Next 는 라우트 묶음마다 조각을 따로 만들어 같은 글을 많게는 열댓 벌 싣는다. 묶음 도구는 한글 같은 글자를 `\uXXXX` 여섯 바이트로 적는다.
 * 그래서 원본 1MB 가 Worker 안에서 10MB 가까이 된다. Worker 크기 한도는 압축 전 64MiB 다.
 *
 * 이 스크립트는 `handler.mjs` 의 문자열 가운데 ASCII 밖 글자가 든 것을 `server-texts.txt` 에 한 벌씩 모은다.
 * 코드에는 그 자리를 잘라 읽는 호출만 남긴다. wrangler 는 `.txt` 를 Text 모듈로 따로 올려 `\u` 표기를 붙이지 않는다.
 * 글이 스크립트 밖에 있어 소스 전체가 글자마다 2바이트로 커지는 일(V8)도 없다. 자른 문자열은 원본을 가리켜 복사본이 생기지 않는다.
 *
 * 쓰는 법: node --experimental-strip-types scripts/release/hoist-server-texts.ts [handler.mjs 경로]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { parse, type Node } from "acorn";

const TEXTS_FILE = "server-texts.txt";
const TEXTS_NAME = "__crossfateServerTexts";
const READ_NAME = "__crossfateText";
/** 묶음에 적힌 길이가 이보다 짧으면 호출로 바꿔도 줄지 않아 그대로 둔다. */
const MIN_SOURCE_LENGTH = 48;

// eslint-disable-next-line no-control-regex -- ASCII 밖 글자가 있는지 본다
const NON_ASCII = /[^\x00-\x7f]/;

type AstNode = Node & Record<string, unknown>;

const isNode = (value: unknown): value is AstNode => typeof value === "object" && value !== null && typeof (value as Node).type === "string";

/** 값이 아니라 이름이나 경로로 쓰이는 자식 칸이다. 호출로 바꾸면 문법이 깨지거나 뜻이 달라진다. */
function skippedChild(node: AstNode, field: string): boolean {
  switch (node.type) {
    case "Property":
    case "MethodDefinition":
    case "PropertyDefinition":
      return field === "key" && node.computed !== true;
    case "ImportDeclaration":
    case "ExportAllDeclaration":
    case "ImportExpression":
      return true;
    case "ExportNamedDeclaration":
      return field !== "declaration";
    case "ExpressionStatement":
      return typeof node.directive === "string";
    case "TaggedTemplateExpression":
      // 태그 함수는 원문(`raw`)도 받으므로 손대지 않는다.
      return field === "quasi";
    default:
      return false;
  }
}

/** 이 노드가 통째로 글 하나면 그 글이다. 끼워 넣는 값이 없는 템플릿 문자열도 글이다. */
function textOf(node: AstNode): string | null {
  if (node.type === "Literal") return typeof node.value === "string" ? node.value : null;
  if (node.type !== "TemplateLiteral" || (node.expressions as unknown[]).length > 0) return null;
  const [only] = node.quasis as { value: { cooked: string | null } }[];
  return only?.value.cooked ?? null;
}

/** `\uXXXX` 로 적는다. 정규식 안에서도 뜻이 같다. */
const escapeNonAscii = (code: string): string =>
  code.replace(/[^\x00-\x7f]/g, (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, "0")}`);

export interface HoistedTexts {
  /** ASCII 만 남은 묶음이다. */
  code: string;
  /** `server-texts.txt` 에 쓸 글 전체다. */
  texts: string;
  /** 바꾼 자리 수다. */
  replaced: number;
  /** 모은 글 수다. */
  unique: number;
}

export function hoistServerTexts(source: string): HoistedTexts {
  if (source.includes(TEXTS_NAME)) throw new Error("이미 글을 모은 묶음이다. OpenNext 빌드부터 다시 한다");

  /** `text` 가 null 이면 정규식이다. */
  const found: { start: number; end: number; text: string | null }[] = [];
  const stack: AstNode[] = [parse(source, { ecmaVersion: "latest", sourceType: "module" }) as unknown as AstNode];
  for (let node = stack.pop(); node !== undefined; node = stack.pop()) {
    const { start, end } = node;
    // 정규식은 묶음 도구가 `\u` 로 바꾸지 않는다. ASCII 밖 글자가 하나라도 남으면 V8 이 묶음 전체를 글자마다 2바이트로 든다.
    if (node.type === "Literal" && "regex" in node) {
      if (NON_ASCII.test(source.slice(start, end))) found.push({ start, end, text: null });
      continue;
    }
    const text = textOf(node);
    if (text !== null) {
      // 짝이 깨진 서로게이트는 UTF-8 파일에 담을 수 없다.
      if (end - start >= MIN_SOURCE_LENGTH && NON_ASCII.test(text) && text.isWellFormed()) found.push({ start, end, text });
      continue;
    }
    for (const [field, value] of Object.entries(node)) {
      if (skippedChild(node, field)) continue;
      if (Array.isArray(value)) stack.push(...value.filter(isNode));
      else if (isNode(value)) stack.push(value);
    }
  }
  found.sort((a, b) => a.start - b.start);

  const offsets = new Map<string, number>();
  const texts: string[] = [];
  let length = 0;
  let replaced = 0;
  const parts: string[] = [`import ${TEXTS_NAME} from "./${TEXTS_FILE}";\nfunction ${READ_NAME}(a,b){return ${TEXTS_NAME}.slice(a,b)}\n`];
  let cursor = 0;
  for (const { start, end, text } of found) {
    parts.push(source.slice(cursor, start));
    cursor = end;
    if (text === null) {
      parts.push(escapeNonAscii(source.slice(start, end)));
      continue;
    }
    let offset = offsets.get(text);
    if (offset === undefined) {
      offset = length;
      offsets.set(text, offset);
      texts.push(text);
      length += text.length;
    }
    // `return"글"` 처럼 붙어 있으면 앞 낱말과 이어지지 않게 띄운다.
    const gap = /[\w$]/.test(source[start - 1] ?? "") ? " " : "";
    parts.push(`${gap}${READ_NAME}(${offset},${offset + text.length})`);
    replaced += 1;
  }
  parts.push(source.slice(cursor));
  return { code: parts.join(""), texts: texts.join(""), replaced, unique: offsets.size };
}

const MIB = 1024 * 1024;

function main(): void {
  const handler = process.argv[2] ?? fileURLToPath(new URL("../../.open-next/server-functions/default/apps/web/handler.mjs", import.meta.url));
  if (!existsSync(handler)) throw new Error(`서버 묶음이 없다: ${handler}. opennextjs-cloudflare build 를 먼저 돌린다`);
  const before = readFileSync(handler, "utf8");
  const { code, texts, replaced, unique } = hoistServerTexts(before);
  // 글이 하나도 없으면 묶음 모양이 바뀐 것이다. 조용히 지나가면 크기가 다시 는다.
  if (replaced === 0) throw new Error("모을 글을 찾지 못했다. OpenNext 묶음의 모양이 바뀌었는지 본다");
  writeFileSync(path.join(path.dirname(handler), TEXTS_FILE), texts);
  writeFileSync(handler, code);
  const size = (text: string) => (Buffer.byteLength(text) / MIB).toFixed(1);
  console.log(`서버 글 모으기: ${replaced}곳을 글 ${unique}개로 모았다. 묶음 ${size(before)} MiB → ${size(code)} MiB + 글 ${size(texts)} MiB`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) main();
