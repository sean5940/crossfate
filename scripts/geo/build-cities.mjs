// 출생지 입력에 쓰는 도시 자료를 만든다.
//
// 좌표와 시간대는 GeoNames(CC BY 4.0) 인구 1천 명 이상 도시에서 가져온다. 한국은
// 시·군·구를 모두 더한다. 도시 이름은 Wikidata(CC0) 라벨을 먼저 쓴다. Wikidata 가
// GeoNames 아이디를 다른 항목에 붙여 둔 도시(인천, 가와사키, 선전 등)는 라벨이
// 비어서 GeoNames 다국어 이름표로 채운다.
//
// 결과는 나라마다 공통 파일(geo/base/<나라>.json: 좌표·시간대·영어 이름)과 언어
// 파일(geo/<언어>/<나라>.json: 영어와 다른 이름만)로 나눈다. 좌표를 언어마다 복사하지
// 않으려는 것이다. 입력 화면은 고른 나라의 두 파일만 내려받는다.
//
// 사용: node scripts/geo/build-cities.mjs [언어...]
// 언어를 주지 않으면 모든 언어를 만든다.
// 원본은 .cache/geo 에 받아 두고 다시 돌릴 때 재사용한다.

import { execFileSync } from "node:child_process";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE = join(ROOT, ".cache/geo");
const WD_CACHE = join(CACHE, "wikidata");
const OUT_PUBLIC = join(ROOT, "apps/web/public/geo");
const OUT_LIB = join(ROOT, "apps/web/lib/geo/countries.json");

const GEONAMES = "https://download.geonames.org/export/dump";
const SPARQL = "https://query.wikidata.org/sparql";
const USER_AGENT = "crossfate-geo-build/1.0 (https://crossfate.app)";

// 화면 언어마다 Wikidata 라벨을 찾는 순서. 없으면 영어 이름으로 물러선다.
// 번체는 `zh` 까지 물러서면 간체 이름이 섞인다. 2026-12-26 에 번체로 바꿔 두었으니 다시 만들면 geo.test.ts 의 간체 시험부터 본다.
const LOCALES = {
  ko: ["ko"],
  en: ["en"],
  ja: ["ja"],
  "zh-hant": ["zh-hant", "zh-tw", "zh-hk", "zh-mo", "zh"],
  "zh-hans": ["zh-hans", "zh-cn", "zh-sg", "zh-my", "zh"],
  th: ["th"],
  vi: ["vi"],
  id: ["id"],
  ar: ["ar"],
};
const LABEL_LANGS = [...new Set([...Object.values(LOCALES).flat(), "mul"])];
const BUILD_LOCALES = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LOCALES);

// 도시 안의 구역, 옛 지명, 버려지거나 사라진 곳은 뺀다.
const SKIP_CODES = new Set(["PPLX", "PPLH", "PPLQ", "PPLW", "PPLCH"]);

// 지금까지 계산이 쓰던 서울 좌표. 기본값을 고른 사람의 결과가 바뀌지 않게 맞춘다.
const COORD_OVERRIDES = { 1835848: [37.5665, 126.978] };

// 두 이름표 모두 정식 이름이 없는 시·군·구. 한국어 화면에서 이 이름을 쓴다.
const KO_NAME_OVERRIDES = { 8417631: "계양구", 8604983: "미추홀구" };

async function download(name) {
  const path = join(CACHE, name);
  if (existsSync(path)) return path;
  const res = await fetch(`${GEONAMES}/${name}`, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`${name} 받기 실패: ${res.status}`);
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
  return path;
}

function readTsv(path) {
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split("\t"));
}

// 소수 셋째 자리면 100m 안쪽이다. 도시 중심점이 그보다 정밀하지 않다.
function round3(n) {
  return Math.round(Number(n) * 1e3) / 1e3;
}

// GeoNames 다국어 이름표에서 필요한 도시와 언어의 이름만 모은다.
// 열: 0 이름 아이디, 1 geonameid, 2 언어, 3 이름, 4 대표 이름, 5 짧은 이름, 6 구어, 7 옛 이름, 8 부터, 9 까지
async function geonamesNames(ids) {
  const path = join(CACHE, "alternateNamesV2.txt");
  if (!existsSync(path)) {
    const zip = await download("alternateNamesV2.zip");
    execFileSync("unzip", ["-o", "-q", zip, "alternateNamesV2.txt", "-d", CACHE]);
  }
  const wanted = new Set(ids);
  const langs = new Set(LABEL_LANGS);
  const names = new Map();

  const lines = createInterface({ input: createReadStream(path), crlfDelay: Infinity });
  for await (const line of lines) {
    const f = line.split("\t");
    if (!wanted.has(f[1])) continue;
    const lang = f[2].toLowerCase();
    if (!langs.has(lang) || f[6] === "1" || f[7] === "1" || f[9]) continue;

    // 한국어 이름 칸에 한자로 적힌 이름('彌鄒忽區')이 섞여 있다. 한글 이름만 받는다.
    if (lang === "ko" && /[一-鿿]/.test(f[3])) continue;
    const byLang = names.get(f[1]) ?? {};
    // 대표 이름이 있으면 그것을, 없으면 처음 나온 이름을 쓴다.
    if (!byLang[lang] || (f[4] === "1" && !byLang[`${lang}!`])) {
      byLang[lang] = f[3];
      if (f[4] === "1") byLang[`${lang}!`] = true;
    }
    names.set(f[1], byLang);
  }
  return names;
}

async function sparql(query) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const res = await fetch(SPARQL, {
      method: "POST",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/sparql-results+json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ query }),
    });
    if (res.ok) return (await res.json()).results.bindings;
    // 요청이 몰리면 잠깐 쉬었다가 다시 묻는다.
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
  throw new Error("Wikidata 조회가 계속 실패했습니다.");
}

function addRows(labels, rows) {
  for (const row of rows) {
    const id = row.gid.value;
    const lang = row.label["xml:lang"];
    const byLang = labels.get(id) ?? {};
    // 한 아이디에 항목이 여럿 붙은 경우 처음 것을 쓴다.
    byLang[lang] ??= row.label.value;
    labels.set(id, byLang);
  }
}

/**
 * GeoNames 아이디마다 Wikidata 언어별 라벨을 모은다.
 *
 * 받은 응답은 캐시에 두고 아이디 단위로 다시 쓴다. 이미 물어본 아이디는 다시
 * 묻지 않는다. 예전 캐시(응답 배열만 담은 파일)는 라벨이 있던 아이디만 안다.
 */
async function labelsFor(ids) {
  mkdirSync(WD_CACHE, { recursive: true });
  const labels = new Map();
  const asked = new Set();
  for (const file of readdirSync(WD_CACHE)) {
    const cached = JSON.parse(readFileSync(join(WD_CACHE, file), "utf8"));
    const rows = Array.isArray(cached) ? cached : cached.rows;
    addRows(labels, rows);
    for (const id of cached.ids ?? rows.map((r) => r.gid.value)) asked.add(id);
  }

  const missing = ids.filter((id) => !asked.has(id));
  const langs = LABEL_LANGS.map((l) => `"${l}"`).join(" ");
  const CHUNK = 400;
  for (let i = 0; i < missing.length; i += CHUNK) {
    const chunk = missing.slice(i, i + CHUNK);
    const values = chunk.map((id) => `"${id}"`).join(" ");
    const rows = await sparql(`
      SELECT ?gid ?label WHERE {
        VALUES ?gid { ${values} }
        VALUES ?lang { ${langs} }
        ?item wdt:P1566 ?gid ; rdfs:label ?label .
        FILTER(LANG(?label) = ?lang)
      }`);
    writeFileSync(join(WD_CACHE, `${chunk[0]}-${chunk.length}.json`), JSON.stringify({ ids: chunk, rows }));
    addRows(labels, rows);
    process.stdout.write(`  Wikidata ${Math.min(i + CHUNK, missing.length)}/${missing.length}\r`);
  }
  process.stdout.write("\n");
  return labels;
}

// "Gwangju, Korea Selatan" 처럼 라벨에 붙은 구분용 꼬리를 뗀다. 행정구역은 따로 보여 준다.
function clean(label) {
  return label.replace(/\s*\([^)]*\)$/, "").replace(/,\s.*$/, "").trim() || label;
}

// Wikidata 라벨을 먼저 보고 없으면 GeoNames 이름을 본다. 둘 다 없으면 영어 이름으로 물러선다.
function pick(wd, gn, prefs, fallback) {
  for (const lang of prefs) {
    if (wd?.[lang]) return clean(wd[lang]);
    if (gn?.[lang]) return clean(gn[lang]);
  }
  for (const lang of ["en", "mul"]) {
    if (wd?.[lang]) return clean(wd[lang]);
  }
  return gn?.en ? clean(gn.en) : fallback;
}

async function unzipOnce(zipName, fileName) {
  const zip = await download(zipName);
  if (!existsSync(join(CACHE, fileName))) {
    execFileSync("unzip", ["-o", "-q", zip, fileName, "-d", CACHE]);
  }
  return join(CACHE, fileName);
}

/**
 * 합쳐지거나 이름이 바뀌어 지금 행정구역 목록에 없는 한국 지명.
 * 그때 태어난 사람은 옛 이름으로 찾으므로 지금 시·군·구에 별칭으로 붙인다.
 * 열쇠는 GeoNames 시·군·구의 영어 이름이다.
 */
const KR_ALIASES = {
  "Changwon-si": ["마산", "진해", "Masan", "Jinhae"],
  "Cheongju-si": ["청원", "Cheongwon"],
  // 인천(도 코드 12). 남구는 2018년 미추홀구가 됐고, 2026년 7월 중구·동구·서구가
  // 제물포구·영종구·검단구로 나뉘었다.
  "Michuhol|12": ["남구"],
  "Jung-gu|12": ["제물포구", "영종구"],
  "Dong-gu|12": ["제물포구"],
  "Seo-gu|12": ["검단구"],
};

// GeoNames 열: 0 id, 1 name, 4 lat, 5 lon, 7 feature code, 8 country, 10 admin1, 14 population, 17 timezone
function toPlace(c) {
  return {
    id: c[0],
    name: c[1],
    code: c[7],
    aliases: KR_ALIASES[`${c[1]}|${c[10]}`] ?? KR_ALIASES[c[1]] ?? [],
    lat: COORD_OVERRIDES[c[0]]?.[0] ?? round3(c[4]),
    lon: COORD_OVERRIDES[c[0]]?.[1] ?? round3(c[5]),
    country: c[8],
    admin: `${c[8]}.${c[10]}`,
    population: Number(c[14]),
    tz: c[17],
  };
}

async function main() {
  mkdirSync(CACHE, { recursive: true });
  await download("admin1CodesASCII.txt");

  // 인구 1천 명 이상 도시. 작은 도시에서 태어난 사람도 찾을 수 있게 한다.
  // 한국은 아래 시·군·구로 채운다. 여기서는 시·군·구에 속하지 않는 서울과
  // 광역시·세종만 남긴다. 나머지는 시·군·구와 겹치거나('고양'과 '고양시') 그 안의
  // 작은 마을이다. GeoNames 열 11 이 2단계 행정구역 코드다.
  const cities = readTsv(await unzipOnce("cities1000.zip", "cities1000.txt"))
    .filter((c) => !SKIP_CODES.has(c[7]) && c[17])
    .filter(
      (c) =>
        c[8] !== "KR" ||
        ((c[7] === "PPLC" || c[7] === "PPLA") && (!c[11] || c[1] === "Sejong")),
    )
    .map(toPlace);

  // 한국은 인구와 상관없이 시·군·구를 모두 넣는다. 군에서 태어난 사람도 자기
  // 고장을 찾아야 한다. 계산에는 시간대와 대략의 좌표만 쓰므로 읍·면·동은 넣지 않는다.
  // 세종은 시·군·구가 없는 단층제라 위의 도시 '세종' 하나로 둔다.
  const krDistricts = readTsv(await unzipOnce("KR.zip", "KR.txt"))
    .filter((c) => c[7] === "ADM2" && c[17] && c[1] !== "Sejong-Si")
    .map(toPlace);
  cities.push(...krDistricts);

  // 열: 0 "KR.11", 1 name, 2 ascii name, 3 geonameid
  const admins = new Map(
    readTsv(join(CACHE, "admin1CodesASCII.txt")).map((a) => [a[0], { name: a[1], id: a[3] }]),
  );

  const adminIds = [...admins.values()].map((a) => a.id);
  const ids = [...new Set([...cities.map((c) => c.id), ...adminIds])];
  // Wikidata 는 큰 도시와 행정구역만 묻는다. 작은 도시는 GeoNames 이름표로 채운다.
  const wdIds = [
    ...new Set([...cities.filter((c) => c.population >= 15000).map((c) => c.id), ...adminIds]),
  ];
  console.log(`도시 ${cities.length}개(한국 시·군·구 ${krDistricts.length}개 포함), 행정구역 ${admins.size}개`);
  const labels = await labelsFor(wdIds);
  const gnNames = await geonamesNames(ids);

  const byCountry = new Map();
  for (const c of cities) {
    const list = byCountry.get(c.country) ?? [];
    list.push(c);
    byCountry.set(c.country, list);
  }

  for (const locale of BUILD_LOCALES) {
    if (!LOCALES[locale]) throw new Error(`모르는 언어: ${locale}`);
  }
  // 공통 파일과 이번에 만드는 언어의 폴더만 새로 쓴다. 다른 언어 파일은 둔다.
  for (const dir of ["base", ...BUILD_LOCALES]) {
    rmSync(join(OUT_PUBLIC, dir), { recursive: true, force: true });
  }
  let bytes = 0;
  const write = (path, data) => {
    const json = JSON.stringify(data);
    bytes += Buffer.byteLength(json);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, json);
  };

  for (const [country, list] of byCountry) {
    // 인구가 많은 도시가 앞에 온다. 첫 도시가 기본값이 된다.
    list.sort((a, b) => b.population - a.population);

    // 같은 도·주 안에서 영어 이름이 같으면 먼저 온(인구가 많은) 것만 남긴다.
    // 언어와 상관없이 한 번만 가려서 모든 언어 파일의 순서가 공통 파일과 같다.
    const seen = new Set();
    const kept = [];
    const tz = [];
    const adminKeys = [];
    const adminIndex = new Map();
    for (const c of list) {
      const english = pick(labels.get(c.id), gnNames.get(c.id), ["en"], c.name);
      if (seen.has(`${c.admin}|${english}`)) continue;
      seen.add(`${c.admin}|${english}`);

      let ai = -1;
      if (admins.has(c.admin)) {
        if (!adminIndex.has(c.admin)) {
          adminIndex.set(c.admin, adminKeys.length);
          adminKeys.push(c.admin);
        }
        ai = adminIndex.get(c.admin);
      }
      if (!tz.includes(c.tz)) tz.push(c.tz);
      kept.push({ c, english, ai });
    }
    const adminEnglish = adminKeys.map((k) => {
      const a = admins.get(k);
      return pick(labels.get(a.id), gnNames.get(a.id), ["en"], a.name);
    });

    // 공통 파일: 좌표·시간대·영어 이름. 모든 언어가 함께 쓴다.
    // 행: [아이디, 위도, 경도, 시간대 번호, 행정구역 번호(-1 은 없음), 영어 이름, 옛 지명?]
    write(join(OUT_PUBLIC, "base", `${country}.json`), {
      tz,
      admin: adminEnglish,
      cities: kept.map(({ c, english, ai }) => {
        const row = [Number(c.id), c.lat, c.lon, tz.indexOf(c.tz), ai, english];
        // 합쳐지거나 바뀐 옛 지명으로도 찾게 붙여 둔다.
        if (c.aliases.length) row.push(c.aliases.join(" "));
        return row;
      }),
    });

    // 언어 파일: 영어 이름과 다른 이름만 번호로 담는다. 없으면 영어 이름을 쓴다.
    for (const locale of BUILD_LOCALES) {
      const prefs = LOCALES[locale];
      const names = {};
      kept.forEach(({ c, english }, i) => {
        const wd = labels.get(c.id);
        const gn = gnNames.get(c.id);
        // 시·군·구는 GeoNames 이름이 '고양시'·'남해군'처럼 정식 이름이다. Wikidata 라벨은
        // '고양'처럼 줄였거나 '남해도'처럼 다른 항목의 이름인 경우가 있어서 뒤로 돌린다.
        const local =
          (locale === "ko" && KO_NAME_OVERRIDES[c.id]) ||
          (c.code === "ADM2" ? pick(gn, wd, prefs, english) : pick(wd, gn, prefs, english));
        if (local !== english) names[i] = local;
      });
      const admin = {};
      adminKeys.forEach((k, i) => {
        const a = admins.get(k);
        const local = pick(labels.get(a.id), gnNames.get(a.id), prefs, adminEnglish[i]);
        if (local !== adminEnglish[i]) admin[i] = local;
      });
      write(join(OUT_PUBLIC, locale, `${country}.json`), { names, admin });
    }
  }

  mkdirSync(dirname(OUT_LIB), { recursive: true });
  writeFileSync(OUT_LIB, `${JSON.stringify([...byCountry.keys()].sort())}\n`);
  console.log(`나라 ${byCountry.size}개, 파일 합계 ${(bytes / 1024 / 1024).toFixed(1)}MB`);
}

await main();
