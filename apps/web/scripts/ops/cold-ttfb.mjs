/**
 * 잠든 서버가 화면의 첫 글자를 보내는 데 얼마나 걸리는지 잰다. 앞단을 붙이기 전과 뒤에 같은 방법으로 쓴다.
 *
 *   node apps/web/scripts/ops/cold-ttfb.mjs --count 20 [--gap-minutes 13] [--paths /guides,/santong] [--out <파일.csv>]
 *
 * 표본 하나는 새 TLS 연결 하나다. 화면을 한 번 부르고 같은 연결로 정적 파일을 두 번 부른다.
 * 초과분은 화면 첫 글자에서 정적 파일의 작은 값을 뺀 것이다. 회선이 느린 날에도 견줄 수 있다.
 * 표본 사이를 12분 넘게 띄워야 서버가 다시 잠든다. 접속 지점(LAX·SEA)마다 값이 달라 나눠 적는다.
 * 요청마다 `x-crossfate-smoke` 를 달아 착지 기록에서 빠진다.
 */
import { appendFileSync, existsSync, writeFileSync } from "node:fs";
import { request } from "node:https";
import { connect } from "node:tls";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

export const MIN_GAP_MINUTES = 12;
const DEFAULT_PATHS = ["/guides", "/santong", "/birth", "/manse", "/taekil"];
const STATIC_PATH = "/ads.txt";
const COLUMNS = ["time", "path", "status", "colo", "front", "tls_s", "page_s", "static_s", "excess_s", "error"];

/** 가운데값과 90번째 값은 가까운 순위로 고른다. 표본이 적어 사이 값을 지어내지 않는다. */
export function quantile(values, q) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)];
}

/** `cf-ray` 끝 세 글자가 접속 지점이다. */
export function coloOf(ray) {
  return /-([A-Z]{3})$/.exec(ray ?? "")?.[1] ?? "?";
}

/** 접속 지점과 앞단의 답(`hit`·`off` 따위)마다 나눠 셈한다. 실패한 표본은 수만 적는다. */
export function summarize(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = row.error ? "실패" : `${row.colo} ${row.front || "앞단 없음"}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, group]) => {
    const values = group.filter((row) => !row.error).map((row) => row.excess_s);
    return { key, count: group.length, median: quantile(values, 0.5), p90: quantile(values, 0.9) };
  });
}

export function parseOptions(argv) {
  const { values } = parseArgs({
    args: argv,
    strict: true,
    options: {
      count: { type: "string", default: "20" },
      "gap-minutes": { type: "string", default: "13" },
      paths: { type: "string", default: DEFAULT_PATHS.join(",") },
      origin: { type: "string", default: "https://crossfate.app" },
      out: { type: "string" },
    },
  });
  const count = Number(values.count);
  const gapMinutes = Number(values["gap-minutes"]);
  const paths = values.paths.split(",").map((path) => path.trim()).filter(Boolean);
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error("--count 는 1~100 이다");
  if (!(gapMinutes > MIN_GAP_MINUTES)) throw new Error(`--gap-minutes 는 ${MIN_GAP_MINUTES} 보다 커야 한다. 덜 쉬면 깨어 있는 서버를 잰다`);
  if (paths.length === 0 || paths.some((path) => !path.startsWith("/"))) throw new Error("--paths 는 / 로 시작하는 주소를 쉼표로 잇는다");
  const origin = new URL(values.origin);
  if (origin.protocol !== "https:") throw new Error("--origin 은 https 주소다");
  return { count, gapMinutes, paths, origin: origin.origin, out: values.out ?? null };
}

const seconds = (from) => Math.round(performance.now() - from) / 1000;

function openSocket(host) {
  return new Promise((resolve, reject) => {
    const socket = connect({ host, port: 443, servername: host, ALPNProtocols: ["http/1.1"] }, () => resolve(socket));
    socket.setNoDelay(true);
    socket.once("error", reject);
  });
}

function get(socket, host, path) {
  return new Promise((resolve, reject) => {
    const from = performance.now();
    const req = request(
      {
        host,
        path,
        createConnection: () => socket,
        headers: {
          // 소켓을 따로 열면 Node 가 Host 에 `:80` 을 붙인다. 앞단은 그 주소를 모르는 주소로 보고 저장본을 내지 않는다.
          host,
          "x-crossfate-smoke": "1",
          "user-agent": "crossfate-cold-ttfb",
          "accept-language": "ko-KR,ko;q=0.9",
          accept: "text/html,*/*",
          connection: "keep-alive",
        },
      },
      (res) => {
        const firstByte = seconds(from);
        res.on("error", reject);
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, firstByte }));
        res.resume();
      },
    );
    req.setTimeout(40_000, () => req.destroy(new Error("40초 안에 답이 없다")));
    req.on("error", reject);
    req.end();
  });
}

async function sample(origin, path) {
  const host = new URL(origin).host;
  const row = Object.fromEntries(COLUMNS.map((name) => [name, ""]));
  row.time = new Date().toISOString();
  row.path = path;
  let socket;
  try {
    const from = performance.now();
    socket = await openSocket(host);
    row.tls_s = seconds(from);
    const page = await get(socket, host, path);
    row.status = page.status;
    row.colo = coloOf(page.headers["cf-ray"]);
    row.front = page.headers["x-crossfate-front"] ?? "";
    row.page_s = page.firstByte;
    const first = await get(socket, host, STATIC_PATH);
    const second = await get(socket, host, STATIC_PATH);
    row.static_s = Math.min(first.firstByte, second.firstByte);
    row.excess_s = Math.round((row.page_s - row.static_s) * 1000) / 1000;
    if (page.status !== 200) row.error = `상태 ${page.status}`;
  } catch (error) {
    row.error = String(error?.message ?? error).replaceAll(",", " ").slice(0, 120);
  } finally {
    socket?.destroy();
  }
  return row;
}

async function main() {
  const { count, gapMinutes, paths, origin, out } = parseOptions(process.argv.slice(2));
  if (out && !existsSync(out)) writeFileSync(out, `${COLUMNS.join(",")}\n`);
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, gapMinutes * 60_000));
    const row = await sample(origin, paths[i % paths.length]);
    rows.push(row);
    const line = COLUMNS.map((name) => row[name]).join(",");
    console.log(line);
    if (out) appendFileSync(out, `${line}\n`);
  }
  for (const group of summarize(rows)) {
    console.log(`${group.key}: ${group.count}개, 초과분 가운데값 ${group.median ?? "-"}초, 90번째 ${group.p90 ?? "-"}초`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
