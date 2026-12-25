/**
 * 앞 에픽의 인수 시험이 공유 그림 해시를 기준 파일에서 읽는 자리를 옮긴 뒤 쓰는 도움이다(ADR-0053 2.3·2.4).
 * 해시 칸 `shareImageSha256` 이 `subtype-regression-base.json` 에서 빠지고 `share-image-baseline.json` 의 `hashes` 로 옮겨 갔다.
 *
 * - `baselineShareHashes()`: 기준 해시(`readShareImageBaseline().hashes`)다. 키는 `personal.<픽스처 id>.<로캘>`·`compat.<짝 id>.<로캘>` 이다.
 * - `currentShareHashesFor(keys, renderer)`: 그 키마다 지금 판에서 공유 그림 응답 바이트 sha256 을 만든다. 시험 파일의 `vi.mock` 이 걸려 있어야 한다.
 * - `diffShareHashes(before, after)`: 값이 다르거나 한쪽에만 있는 키를 정렬해서 낸다.
 * - 이 모듈 안에서는 단언하지 않는다.
 */

import type { RegressionRenderer } from "@/test-support/subtype-regression";

type RenderLocale = Parameters<RegressionRenderer["compat"]>[1];

export async function baselineShareHashes(): Promise<Readonly<Record<string, string>>> {
  const { readShareImageBaseline } = await import("@/test-support/share-image-baseline");
  return readShareImageBaseline().hashes;
}

export function diffShareHashes(before: Readonly<Record<string, string>>, after: Readonly<Record<string, string>>): string[] {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].filter((key) => before[key] !== after[key]).sort();
}

/** `personal.<id>.<로캘>` 꼴 키를 종류·id·로캘로 나눈다. id 에 점이 있어도 앞뒤 마디만 떼어 읽는다. */
function splitKey(key: string): { kind: string; id: string; locale: string } {
  const parts = key.split(".");
  const kind = parts.shift() ?? "";
  const locale = parts.pop() ?? "";
  return { kind, id: parts.join("."), locale };
}

/** `next/og` 가 글꼴을 받지 못했을 때 남기는 말의 첫머리다. 던지지 않고 그 글자를 뺀 그림을 낸다. */
const FONT_MISS = "Failed to load dynamic font";
const FONT_RETRIES = 2;
const FONT_RETRY_WAIT_MS = 2_000;

/**
 * 별명은 그릴 때마다 구글 글꼴에서 받은 글자로 그린다. 그 요청이 끊기면 글자가 빠진 그림이 나와 해시가 갈린다.
 * 그 말이 남은 그림만 다시 그린다. 그림이 정말로 바뀐 칸은 다시 그려도 같은 해시라 여전히 드러난다.
 */
async function drawWithFonts<T>(draw: () => Promise<T>): Promise<T> {
  for (let left = FONT_RETRIES; ; left -= 1) {
    const print = console.error;
    let missed = false;
    console.error = (...args: unknown[]) => {
      if (String(args[0]).startsWith(FONT_MISS)) missed = true;
      print(...args);
    };
    try {
      const drawn = await draw();
      if (!missed || left === 0) return drawn;
    } finally {
      console.error = print;
    }
    await new Promise((resolve) => setTimeout(resolve, FONT_RETRY_WAIT_MS));
  }
}

export async function currentShareHashesFor(keys: readonly string[], renderer: RegressionRenderer): Promise<Record<string, string>> {
  const { SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
  const { setFixtureCookieHeader } = await import("@/test-support/epic-20261104/fixtures");
  const pairs = new Map(SUBTYPE_REGRESSION_PAIRS.map((pair) => [pair.id, pair]));

  // 기준을 뽑을 때 `OWNER_SECRET` 이 없었고 요청 쿠키가 비어 있었으므로 같게 맞추고 끝나면 되돌린다(`afterRegression` 과 같다).
  const savedSecret = process.env.OWNER_SECRET;
  delete process.env.OWNER_SECRET;
  setFixtureCookieHeader("");
  try {
    const hashes: Record<string, string> = {};
    for (const key of keys) {
      const { kind, id, locale } = splitKey(key);
      if (kind === "personal") {
        hashes[key] = await drawWithFonts(() => renderer.personalShareImageSha256(id, locale as RenderLocale));
      } else {
        const pair = pairs.get(id);
        hashes[key] = pair === undefined ? "(궁합 짝 없음)" : ((await drawWithFonts(() => renderer.compat(pair, locale as RenderLocale))).shareImageSha256 ?? "(렌더러가 해시를 내지 않음)");
      }
    }
    return hashes;
  } finally {
    if (savedSecret !== undefined) process.env.OWNER_SECRET = savedSecret;
  }
}
