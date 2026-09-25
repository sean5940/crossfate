// 출생지 입력에 쓰는 도시 자료를 만든다.
//
// 좌표와 시간대는 GeoNames(CC BY 4.0) 인구 1만 5천 명 이상 도시에서 가져온다.
// 도시 이름은 Wikidata(CC0) 라벨을 먼저 쓴다. Wikidata 가 GeoNames 아이디를 다른
// 항목에 붙여 둔 도시(인천, 가와사키, 선전 등)는 라벨이 비어서 GeoNames 다국어
// 이름표로 채운다. 결과는 언어·나라별 파일로 나눠 둔다. 입력 화면은 고른 나라
// 파일 하나만 내려받는다.
//
// 사용: node scripts/geo/build-cities.mjs [언어...]
// 언어를 주지 않으면 켜 둔 언어(ko)만 만든다. 언어를 켤 때 그 언어를 더해 돌린다.
// 원본은 .cache/geo 에 받아 두고 다시 돌릴 때 재사용한다.

import { execFileSync } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
const USER_AGENT = "crossfate-geo-build/1.0 (https://crossfate.green5940.workers.dev)";

// 화면 언어마다 Wikidata 라벨을 찾는 순서. 없으면 영어 이름으로 물러선다.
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
const BUILD_LOCALES = process.argv.slice(2).length ? process.argv.slice(2) : ["ko"];

// 도시 안의 구역, 옛 지명, 버려지거나 사라진 곳은 뺀다.
const SKIP_CODES = new Set(["PPLX", "PPLH", "PPLQ", "PPLW", "PPLCH"]);

// 지금까지 계산이 쓰던 서울 좌표. 기본값을 고른 사람의 결과가 바뀌지 않게 맞춘다.
const COORD_OVERRIDES = { 1835848: [37.5665, 126.978] };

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

// GeoNames 아이디마다 언어별 라벨을 모은다. 응답은 묶음마다 캐시에 둔다.
async function labelsFor(ids) {
  mkdirSync(WD_CACHE, { recursive: true });
  const labels = new Map();
  const langs = LABEL_LANGS.map((l) => `"${l}"`).join(" ");
  const CHUNK = 400;

  for (let i = 0; i < ids.length; i += CHUNK) {
    const chunk = ids.slice(i, i + CHUNK);
    const cachePath = join(WD_CACHE, `${chunk[0]}-${chunk.length}.json`);
    let rows;
    if (existsSync(cachePath)) {
      rows = JSON.parse(readFileSync(cachePath, "utf8"));
    } else {
      const values = chunk.map((id) => `"${id}"`).join(" ");
      rows = await sparql(`
        SELECT ?gid ?label WHERE {
          VALUES ?gid { ${values} }
          VALUES ?lang { ${langs} }
          ?item wdt:P1566 ?gid ; rdfs:label ?label .
          FILTER(LANG(?label) = ?lang)
        }`);
      writeFileSync(cachePath, JSON.stringify(rows));
      process.stdout.write(`  Wikidata ${Math.min(i + CHUNK, ids.length)}/${ids.length}\r`);
    }
    for (const row of rows) {
      const id = row.gid.value;
      const lang = row.label["xml:lang"];
      const byLang = labels.get(id) ?? {};
      // 한 아이디에 항목이 여럿 붙은 경우 처음 것을 쓴다.
      byLang[lang] ??= row.label.value;
      labels.set(id, byLang);
    }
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

async function main() {
  mkdirSync(CACHE, { recursive: true });
  const zip = await download("cities15000.zip");
  if (!existsSync(join(CACHE, "cities15000.txt"))) {
    execFileSync("unzip", ["-o", "-q", zip, "-d", CACHE]);
  }
  await download("admin1CodesASCII.txt");

  // GeoNames 열: 0 id, 1 name, 4 lat, 5 lon, 7 feature code, 8 country, 10 admin1, 14 population, 17 timezone
  const cities = readTsv(join(CACHE, "cities15000.txt"))
    .filter((c) => !SKIP_CODES.has(c[7]) && c[17])
    .map((c) => ({
      id: c[0],
      name: c[1],
      lat: COORD_OVERRIDES[c[0]]?.[0] ?? round3(c[4]),
      lon: COORD_OVERRIDES[c[0]]?.[1] ?? round3(c[5]),
      country: c[8],
      admin: `${c[8]}.${c[10]}`,
      population: Number(c[14]),
      tz: c[17],
    }));

  // 열: 0 "KR.11", 1 name, 2 ascii name, 3 geonameid
  const admins = new Map(
    readTsv(join(CACHE, "admin1CodesASCII.txt")).map((a) => [a[0], { name: a[1], id: a[3] }]),
  );

  const ids = [
    ...cities.map((c) => c.id),
    ...[...admins.values()].map((a) => a.id),
  ];
  console.log(`도시 ${cities.length}개, 행정구역 ${admins.size}개`);
  const labels = await labelsFor([...new Set(ids)]);
  const gnNames = await geonamesNames(ids);

  const byCountry = new Map();
  for (const c of cities) {
    const list = byCountry.get(c.country) ?? [];
    list.push(c);
    byCountry.set(c.country, list);
  }

  let bytes = 0;

  for (const locale of BUILD_LOCALES) {
    const prefs = LOCALES[locale];
    if (!prefs) throw new Error(`모르는 언어: ${locale}`);
    rmSync(join(OUT_PUBLIC, locale), { recursive: true, force: true });
    mkdirSync(join(OUT_PUBLIC, locale), { recursive: true });
    for (const [country, list] of byCountry) {
      // 인구가 많은 도시가 앞에 온다. 첫 도시가 기본값이 된다.
      list.sort((a, b) => b.population - a.population);

      const tz = [];
      const adminNames = [];
      const adminIndex = new Map();
      const rows = list.map((c) => {
        if (!tz.includes(c.tz)) tz.push(c.tz);

        let ai = -1;
        const admin = admins.get(c.admin);
        if (admin) {
          if (!adminIndex.has(c.admin)) {
            adminIndex.set(c.admin, adminNames.length);
            adminNames.push(pick(labels.get(admin.id), gnNames.get(admin.id), prefs, admin.name));
          }
          ai = adminIndex.get(c.admin);
        }

        const wd = labels.get(c.id);
        const gn = gnNames.get(c.id);
        const english = pick(wd, gn, ["en"], c.name);
        const local = pick(wd, gn, prefs, english);
        const row = [Number(c.id), c.lat, c.lon, tz.indexOf(c.tz), ai, local];
        // 찾을 때 영어 이름으로도 잡히게 다르면 붙여 둔다.
        if (english !== local) row.push(english);
        return row;
      });

      const json = JSON.stringify({ tz, admin: adminNames, cities: rows });
      bytes += json.length;
      writeFileSync(join(OUT_PUBLIC, locale, `${country}.json`), json);
    }
  }

  mkdirSync(dirname(OUT_LIB), { recursive: true });
  writeFileSync(OUT_LIB, `${JSON.stringify([...byCountry.keys()].sort())}\n`);
  console.log(`나라 ${byCountry.size}개, 파일 합계 ${(bytes / 1024 / 1024).toFixed(1)}MB`);
}

await main();
