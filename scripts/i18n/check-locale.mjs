// 번역 파일이 한국어 기준본과 같은 모양인지 확인한다.
//
// 사용: node scripts/i18n/check-locale.mjs <언어> [<언어>...]
// 언어를 주지 않으면 번역 파일이 있는 언어를 모두 본다.
//
// 보는 것
// - 키 경로가 기준본과 같은가(빠진 키, 남는 키)
// - 배열 길이가 같은가
// - {자리} 표시가 같은가. 한국어의 {이름:조사} 는 조사를 떼고 {이름} 으로 본다
// - <b> 태그 수가 같은가
// - 한글이 남아 있지 않은가(한국어가 아닌 언어만)
// - 유형 이름에 하이픈이 없는가. 유형 페이지 주소가 공백을 하이픈으로 바꾼다
//
// 약관은 번역하지 않는다. 나라마다 그 나라 법으로 따로 쓰고 i18n/legal 에 둔다.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const DIRS = [
  // adUnlock.json 은 광고 열기(ADR-0037)가 켜진 ko·en 에만 둔다. ko↔en 키 짝은 messageKeys.test.ts 가 본다.
  // home-omikuji-entry.json 은 산통 화면이 있는 언어(i18n/santong-locales.ts)의 첫 화면 입구 문구다. 그 밖의 산통 글은 copy-*.test.ts 가 본다.
  // 신년 문구 다섯 파일도 신년 화면이 있는 ko·en 에만 둔다(ADR-0077). ko↔en 키 짝은 messageKeys.test.ts 가 본다.
  // 조각보 첫 화면·공통 틀·산통 뽑기 문구 세 파일도 열린 언어인 ko·en 에만 둔다(ADR-0078). 키 짝은 같은 시험이 본다.
  // birth-year.json 은 나이표 묶음이 있는 언어(i18n/birth-year-locales.ts)에만 둔다.
  {
    base: join(ROOT, "apps/web/i18n"),
    skip: new Set([
      "adUnlock.json",
      "home-omikuji-entry.json",
      "newyear.json",
      "newyear-ddi.json",
      "newyear-family.json",
      "newyear-kit.json",
      "home-newyear-entry.json",
      "home-jogakbo.json",
      "frame.json",
      "omikuji-santong.json",
      "birth-year.json",
    ]),
  },
  { base: join(ROOT, "packages/narrate/src/locales"), skip: new Set() },
];

const HANGUL = /[가-힣ㄱ-ㆎ]/;

function placeholders(s) {
  return [...s.matchAll(/\{(\w+)(?::[^}]+)?\}/g)].map((m) => m[1]).sort().join(",");
}

function boldCount(s) {
  return (s.match(/<b>/g) ?? []).length;
}

function walk(ko, tr, path, problems, locale) {
  if (Array.isArray(ko)) {
    if (!Array.isArray(tr)) return problems.push(`${path}: 배열이어야 함`);
    if (ko.length !== tr.length) problems.push(`${path}: 길이 ${ko.length} ≠ ${tr.length}`);
    ko.forEach((v, i) => walk(v, tr[i], `${path}[${i}]`, problems, locale));
    return;
  }
  if (ko && typeof ko === "object") {
    if (!tr || typeof tr !== "object" || Array.isArray(tr)) return problems.push(`${path}: 객체여야 함`);
    for (const k of Object.keys(ko)) {
      if (!(k in tr)) problems.push(`${path}.${k}: 빠짐`);
      else walk(ko[k], tr[k], `${path}.${k}`, problems, locale);
    }
    for (const k of Object.keys(tr)) if (!(k in ko)) problems.push(`${path}.${k}: 기준본에 없음`);
    return;
  }
  if (typeof ko === "string") {
    if (typeof tr !== "string") return problems.push(`${path}: 문자열이어야 함`);
    if (placeholders(ko) !== placeholders(tr)) {
      problems.push(`${path}: 자리 표시 {${placeholders(ko)}} ≠ {${placeholders(tr)}}`);
    }
    if (boldCount(ko) !== boldCount(tr)) problems.push(`${path}: <b> 수 다름`);
    if (locale !== "ko" && HANGUL.test(tr)) problems.push(`${path}: 한글이 남음 "${tr.slice(0, 40)}"`);
    if (ko.trim() && !tr.trim()) problems.push(`${path}: 비어 있음`);
    return;
  }
  if (typeof ko !== typeof tr) problems.push(`${path}: 값의 종류가 다름`);
}

export function checkLocale(locale) {
  const problems = [];
  for (const { base, skip } of DIRS) {
    const koDir = join(base, "ko");
    for (const file of readdirSync(koDir)) {
      if (!file.endsWith(".json") || skip.has(file)) continue;
      const trPath = join(base, locale, file);
      if (!existsSync(trPath)) {
        problems.push(`${locale}/${file}: 파일 없음`);
        continue;
      }
      const ko = JSON.parse(readFileSync(join(koDir, file), "utf8"));
      let tr;
      try {
        tr = JSON.parse(readFileSync(trPath, "utf8"));
      } catch (e) {
        problems.push(`${locale}/${file}: JSON 오류 ${e.message}`);
        continue;
      }
      walk(ko, tr, `${locale}/${file}`, problems, locale);
      if (file === "types.json") {
        for (const [key, t] of Object.entries(tr.names ?? tr)) {
          if (t && typeof t.name === "string" && t.name.includes("-")) {
            problems.push(`${locale}/types.json ${key}: 유형 이름에 하이픈`);
          }
        }
      }
    }
  }
  return problems;
}

function localesWithFiles() {
  return readdirSync(join(ROOT, "packages/narrate/src/locales")).filter((l) => l !== "ko");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const locales = process.argv.slice(2).length ? process.argv.slice(2) : localesWithFiles();
  let failed = 0;
  for (const locale of locales) {
    const problems = checkLocale(locale);
    console.log(`${locale}: ${problems.length ? `문제 ${problems.length}건` : "통과"}`);
    for (const p of problems.slice(0, 30)) console.log(`  ${p}`);
    if (problems.length) failed += 1;
  }
  process.exit(failed ? 1 : 0);
}
