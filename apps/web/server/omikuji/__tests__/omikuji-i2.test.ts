// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OMIKUJI_BURN_DURATION_MS, OMIKUJI_BURN_EASING } from "@/components/omikuji/OmikujiBurnStage";
import {
  OMIKUJI_BURN_COPY_KO,
  OMIKUJI_DRAW_COPY_KO,
  OMIKUJI_RESULT_COPY_KO,
  OMIKUJI_SHARED_COPY_KO,
} from "@/components/omikuji/copy";
import {
  OMIKUJI_SOUND_SRC,
  OPEN_VIBRATION_PATTERN,
  SHAKE_CUE_INTERVAL_MS,
  SHAKE_VIBRATION_MS,
  SOUND_PREF_KEY,
  SOUND_VOLUME,
} from "@/components/omikuji/sound";
import { uxKeyI2 } from "@/components/omikuji/ux-key";
import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";

import { type PreviewSpec, previewInputHash, previewSpecs } from "../../../scripts/omikuji-preview/render.mts";
import { OMIKUJI_GRADES, type OmikujiGrade } from "../grades";
import {
  OMIKUJI_BURNED_PREVIEW_PATH,
  OMIKUJI_PREVIEW_SIZE,
  OMIKUJI_PREVIEW_VERSION,
  OMIKUJI_SHARE_QUERY,
  formatDrawDateKo,
  omikujiPreviewPath,
  omikujiSharePath,
  omikujiShareUrl,
} from "../paths";
import { SHARE_ID_LENGTH, SHARE_ID_PATTERN, newShareId } from "../share-id";
import { BURN_FORBIDDEN_TERMS, BURN_TIME_PATTERN, burnCopyViolations } from "../verses";

describe("공유 ID", () => {
  it("omikuji share id format", () => {
    const ids = Array.from({ length: 10_000 }, () => newShareId());
    expect(ids.every((id) => SHARE_ID_PATTERN.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("공유 ID 1만 개에는 62글자(0-9A-Za-z)가 모두 나온다", () => {
    const seen = new Set(Array.from({ length: 10_000 }, () => newShareId()).join(""));
    const all = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    expect([...all].filter((char) => !seen.has(char))).toEqual([]);
  });

  it("꼴 검사는 12자 base62 만 받고 11자·13자·기호·빈 글은 거절한다", () => {
    expect(SHARE_ID_LENGTH).toBe(12);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZZ")).toBe(true);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZ")).toBe(false);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZZZ")).toBe(false);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9c-Z")).toBe(false);
    expect(SHARE_ID_PATTERN.test("")).toBe(false);
  });
});

describe("공유 주소와 날짜 줄", () => {
  it("공유 주소는 공유 페이지 경로에 유입 표시를 붙이고 뽑기 토큰·ID 를 싣지 않는다", () => {
    expect(omikujiSharePath("k7Qm2xPa9cZZ")).toBe("/omikuji/s/k7Qm2xPa9cZZ");
    expect(OMIKUJI_SHARE_QUERY).toBe("utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2");
    expect(omikujiShareUrl("https://x.example", "k7Qm2xPa9cZZ")).toBe(
      "https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2",
    );
  });

  it("미리보기 경로는 판 이름·단계·글 번호로 만들고 재 상태는 burned.png 다", () => {
    expect(OMIKUJI_PREVIEW_VERSION).toBe("v1");
    expect(OMIKUJI_PREVIEW_SIZE).toEqual({ width: 800, height: 400 });
    expect(omikujiPreviewPath("daehyung", 7)).toBe("/omikuji/og/v1/daehyung-7.png");
    expect(OMIKUJI_BURNED_PREVIEW_PATH).toBe("/omikuji/og/v1/burned.png");
  });

  it("날짜가 1일이면 '1일', 두 자리 달·일이면 그대로 쓴다", () => {
    expect(formatDrawDateKo("2026-12-01")).toBe("2026년 12월 1일에 뽑은 운세");
    expect(formatDrawDateKo("2026-01-09")).toBe("2026년 1월 9일에 뽑은 운세");
    expect(formatDrawDateKo("2026-11-17")).toBe("2026년 11월 17일에 뽑은 운세");
  });
});

function previewVerse(no: number, chojang: string, retired?: true): OmikujiVerse {
  return {
    no,
    chojang,
    jungjang: "바람 따라 고개 돌려 먼 데를 보니",
    jongjang: "오늘은 천천히 걸어도 좋으시라",
    reading: "천천히 가도 닿는 날이에요.",
    todo: "창문 열고 바람 쐬기",
    ...(retired === undefined ? {} : { retired }),
  };
}

/** 대운에 내린 글 하나를 섞고 나머지 단계는 한 편씩 둔 풀 */
const PREVIEW_POOL: Record<OmikujiGrade, OmikujiVerse[]> = {
  daeun: [previewVerse(1, "동쪽 산 솔가지에"), previewVerse(2, "봄 강물 얼음 풀려", true)],
  jungun: [previewVerse(1, "들녘에 이삭 익어")],
  soun: [previewVerse(1, "처마 끝 낙숫물이")],
  botong: [previewVerse(1, "장터에 해가 높아")],
  sohyung: [previewVerse(1, "소나기 지나간 뒤")],
  junghyung: [previewVerse(1, "얼음장 밑으로도")],
  daehyung: [previewVerse(4, "먹구름 낮게 깔려")],
};

describe("미리보기 입력 목록과 해시", () => {
  it("내린 글이 섞인 풀이면 글마다 <단계>-<번호>.png 한 장씩과 burned.png 한 장이 나온다", () => {
    expect(previewSpecs(PREVIEW_POOL).map((spec) => spec.file)).toEqual([
      "daeun-1.png",
      "daeun-2.png",
      "jungun-1.png",
      "soun-1.png",
      "botong-1.png",
      "sohyung-1.png",
      "junghyung-1.png",
      "daehyung-4.png",
      "burned.png",
    ]);
  });

  it("재 상태 입력은 단계 이름·시조·수묵화 칸이 null 이고 글 입력은 그 단계 수묵화 파일 이름을 담는다", () => {
    const specs = previewSpecs(PREVIEW_POOL);
    expect(specs.find((spec) => spec.file === "burned.png")).toEqual({
      file: "burned.png",
      gradeName: null,
      sijo: null,
      inkFile: null,
      footer: "교차운세 crossfate.app",
      version: "v1",
    });
    expect(specs.find((spec) => spec.file === "daeun-2.png")).toEqual({
      file: "daeun-2.png",
      gradeName: "대운",
      sijo: ["봄 강물 얼음 풀려", "바람 따라 고개 돌려 먼 데를 보니", "오늘은 천천히 걸어도 좋으시라"],
      inkFile: "daeun.png",
      footer: "교차운세 crossfate.app",
      version: "v1",
    });
  });

  it("같은 입력은 같은 해시이고 시조 한 줄이나 판 이름이 바뀌면 다른 해시다", () => {
    const base: PreviewSpec = {
      file: "daeun-1.png",
      gradeName: "대운",
      sijo: ["가", "나", "다"],
      inkFile: "daeun.png",
      footer: "교차운세 crossfate.app",
      version: "v1",
    };
    expect(previewInputHash({ ...base })).toBe(previewInputHash(base));
    expect(previewInputHash({ ...base, sijo: ["가", "나", "라"] })).not.toBe(previewInputHash(base));
    expect(previewInputHash({ ...base, version: "v2" })).not.toBe(previewInputHash(base));
  });
});

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));

/** PNG 머리(IHDR)의 가로·세로. 파일이 없거나 서명이 PNG 가 아니면 null 이다. */
function pngSize(file: string): { width: number; height: number } | null {
  if (!existsSync(file)) return null;
  const bytes = readFileSync(file);
  if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// 필수 게이트 시험 이름은 ADR-0041 6절 그대로다. 문구를 고치고 그림을 다시 그리지 않으면 여기서 막힌다.
describe("미리보기 그림 자산", () => {
  it("omikuji preview assets match pool", () => {
    const pagePaths = [
      ...OMIKUJI_GRADES.flatMap((grade) => OMIKUJI_VERSES_KO[grade].map((verse) => omikujiPreviewPath(grade, verse.no))),
      OMIKUJI_BURNED_PREVIEW_PATH,
    ];
    expect(pagePaths.length).toBeGreaterThan(1);
    expect(pagePaths.filter((page) => pngSize(path.join(PUBLIC_DIR, page))?.width !== 800)).toEqual([]);
    expect(pagePaths.filter((page) => pngSize(path.join(PUBLIC_DIR, page))?.height !== 400)).toEqual([]);

    const dir = path.join(PUBLIC_DIR, "omikuji/og", OMIKUJI_PREVIEW_VERSION);
    const specs = previewSpecs();
    const manifest: unknown = JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8"));
    expect(manifest).toEqual(Object.fromEntries(specs.map((spec) => [spec.file, previewInputHash(spec)])));
    expect(readdirSync(dir).sort()).toEqual([...specs.map((spec) => spec.file), "manifest.json"].sort());
  });
});

describe("뽑기 화면 Key 와 소리 상수", () => {
  it("화면 번호와 요소 이름으로 ux.omikuji_draw_i2 Key 를 만든다", () => {
    expect(uxKeyI2("02", "burn_block")).toBe("ux.omikuji_draw_i2.02.burn_block");
    expect(uxKeyI2("01", "sound_toggle")).toBe("ux.omikuji_draw_i2.01.sound_toggle");
    expect(uxKeyI2("03", "try_draw")).toBe("ux.omikuji_draw_i2.03.try_draw");
  });

  it("소리·진동 상수가 ADR-0041 2.7 의 값과 같다", () => {
    expect(SOUND_PREF_KEY).toBe("omikuji:sound");
    expect(OMIKUJI_SOUND_SRC).toEqual({ shake: "/omikuji/sound/shake.mp3", open: "/omikuji/sound/open.mp3" });
    expect(SOUND_VOLUME).toBe(0.6);
    expect(SHAKE_CUE_INTERVAL_MS).toBe(400);
    expect(SHAKE_VIBRATION_MS).toBe(30);
    expect(OPEN_VIBRATION_PATTERN).toEqual([60, 40, 60]);
  });
});

// 금지 낱말은 UX-omikuji-draw-i2-02 1절 둘째 목록(context/TASK-0a.md 3절 S4a 주)에서 글자째 옮겼다.
const EXPECTED_BURN_FORBIDDEN_TERMS = [
  "불길",
  "재앙",
  "화를 입",
  "조심하지 않으면",
  "큰일",
  "위험",
  "망하",
  "죽",
  "사고",
  "병",
  "저주",
  "액운",
  "지금 바로",
  "서둘러",
  "남은 시간",
  "곧 사라",
  "마감",
  "놓치",
  "오늘만",
  "안 태우면",
  "운이 바뀌",
  "나쁜 기운",
  "씻어",
  "막아",
];

describe("불태우기 문구 검사", () => {
  it("omikuji burn copy", () => {
    expect(burnCopyViolations(Object.values(OMIKUJI_BURN_COPY_KO))).toEqual([]);
    expect(burnCopyViolations(["30초 안에 태우세요"])).not.toEqual([]);
  });

  it("공유 페이지의 재 상태 문구에도 금지 낱말과 시간 꼴이 없다", () => {
    const { burnedTitle, burnedArtAlt, burnedNote, burnedPageTitle, burnedDescription } = OMIKUJI_SHARED_COPY_KO;
    expect(burnCopyViolations([burnedTitle, burnedArtAlt, burnedNote, burnedPageTitle, burnedDescription])).toEqual([]);
  });

  it("금지 낱말 목록은 브리프의 스물네 낱말과 같다", () => {
    expect(BURN_FORBIDDEN_TERMS).toEqual(EXPECTED_BURN_FORBIDDEN_TERMS);
  });

  it("금지 낱말이 하나라도 든 글은 그 낱말이 걸려 나온다", () => {
    const missed = EXPECTED_BURN_FORBIDDEN_TERMS.filter(
      (term) => !burnCopyViolations([`오늘은 ${term} 이야기를 하지 않아요`]).includes(term),
    );
    expect(missed).toEqual([]);
  });

  it("숫자 뒤에 초·분이 붙은 글은 공백이 있어도 시간 꼴로 걸린다", () => {
    expect(BURN_TIME_PATTERN.test("30초 안에 태우세요")).toBe(true);
    expect(burnCopyViolations(["5 분 뒤에 다시 와요"])).toEqual(["5 분"]);
  });

  it("숫자가 없는 초·분이나 다른 단위는 시간 꼴로 걸리지 않는다", () => {
    expect(burnCopyViolations(["몇 분 뒤에 다시 와요", "초대장 세 장", "광고 1편을 보세요"])).toEqual([]);
  });
});

// 기대값은 brief.md 4.1·4.2·4.3 「보이는 문구 절 원문」 표에서 글자째 옮겼다.
describe("불태우기·공유 페이지·소리 문구 값", () => {
  it("소리 토글과 링크 상자 이름이 화면 명세 표와 같다", () => {
    expect(OMIKUJI_DRAW_COPY_KO.soundToggle).toBe("소리·진동 켜기");
    expect(OMIKUJI_RESULT_COPY_KO.shareBoxLabel).toBe("친구에게 이 결과 보내기");
  });

  it("불태우기 문구 열세 칸이 결과 화면 명세 표와 글자까지 같다", () => {
    expect(OMIKUJI_BURN_COPY_KO).toEqual({
      offerTitle: "원하면 이 종이를 태워 보낼 수 있어요",
      notice:
        "광고 한 편을 끝까지 보면 이 결과가 적힌 종이가 타서 재가 돼요. 태우지 않아도 풀이는 그대로 볼 수 있어요.",
      button: "광고 보고 불태우기",
      checking: "광고 시청을 확인하고 있어요",
      failNotConfirmed: "광고 시청을 확인하지 못했어요. 다시 시도해 주세요.",
      failNotFinished: "광고를 끝까지 보지 않아 태우지 못했어요. 다시 시도해 주세요.",
      failOffline: "인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요.",
      unavailable: "지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.",
      retry: "다시 시도",
      burning: "종이를 태우고 있어요",
      burnedTitle: "태워 보낸 뽑기",
      burnedArtAlt: "재 그림: 타고 남은 화선지 재 몇 줌",
      burnedNote: "이 뽑기는 종이째 태워 재가 됐어요. 남은 하루는 가볍게 보내요.",
    });
  });

  it("공유 페이지 문구 칸이 공유 페이지 명세 표와 글자까지 같다", () => {
    const { pageTitle, description, ...fixed } = OMIKUJI_SHARED_COPY_KO;
    void pageTitle;
    void description;
    expect(fixed).toEqual({
      tryHint: "폰을 흔들어 하루 세 번, 내 오늘의 운세도 뽑을 수 있어요.",
      tryButton: "나도 뽑아 보기",
      burnedTitle: "태워 보낸 뽑기",
      burnedArtAlt: "재 그림: 타고 남은 화선지 재 몇 줌",
      burnedNote: "뽑은 사람이 이 종이를 태워 보내 재만 남았어요. 오늘의 운세는 직접 뽑아 보세요.",
      notFoundTitle: "이 뽑기를 찾을 수 없어요",
      notFoundMessage: "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.",
      notFoundLink: "오늘의 운세 뽑으러 가기",
      burnedPageTitle: "태워 보낸 뽑기 - 교차운세",
      burnedDescription: "뽑은 사람이 태워 보낸 운세예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.",
      previewFooter: "교차운세 crossfate.app",
    });
  });

  it("공유 페이지 제목과 설명 메타에 단계 이름이 들어간다", () => {
    expect(OMIKUJI_SHARED_COPY_KO.pageTitle("대운")).toBe("흔들어 뽑은 오늘의 운세 대운 - 교차운세");
    expect(OMIKUJI_SHARED_COPY_KO.description("대운")).toBe(
      "수묵화 위 시조 한 수로 받은 대운 풀이예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.",
    );
  });
});

describe("불태우기 연출 상수", () => {
  it("연출 시간 2400ms 와 곡선 cubic-bezier(0.4, 0, 0.6, 1) 이 ADR-0041 값과 같다", () => {
    expect(OMIKUJI_BURN_DURATION_MS).toBe(2400);
    expect(OMIKUJI_BURN_EASING).toBe("cubic-bezier(0.4, 0, 0.6, 1)");
  });
});

const WEB_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const FOLLOWED_DIRS = ["server/omikuji/", "components/omikuji/", "content/omikuji/"];
const SOURCE_EXTENSIONS = [".ts", ".tsx"];

/** 값 import 의 경로 글을 모은다. `import type` 과 `export ... from` 은 건너뛴다. */
function valueImportSpecifiers(source: string): string[] {
  const named = [...source.matchAll(/^import\s+(?!type\s)[^;]*?\sfrom\s+["']([^"']+)["']/gm)];
  const bare = [...source.matchAll(/^import\s+["']([^"']+)["']/gm)];
  return [...named, ...bare].map((match) => match[1] ?? "");
}

/** `@/` 와 상대 경로를 apps/web 기준 파일로 푼다. 소스 파일이 아니면 null 이다. */
function resolveSource(fromFile: string, specifier: string): string | null {
  const base = specifier.startsWith("@/")
    ? path.join(WEB_ROOT, specifier.slice(2))
    : specifier.startsWith(".")
      ? path.resolve(path.dirname(fromFile), specifier)
      : null;
  if (base === null) return null;
  const candidates = [...SOURCE_EXTENSIONS.map((ext) => `${base}${ext}`), ...SOURCE_EXTENSIONS.map((ext) => path.join(base, `index${ext}`))];
  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

/** 시작 파일에서 값 import 를 따라가며 `node:` 로 시작하는 import 가 있는 (파일, 경로) 를 모은다. */
function nodeBuiltinImports(starts: readonly string[]): string[] {
  const seen = new Set<string>();
  const found: string[] = [];
  const queue = [...starts];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const specifier of valueImportSpecifiers(readFileSync(file, "utf8"))) {
      if (specifier.startsWith("node:")) {
        found.push(`${path.relative(WEB_ROOT, file)} -> ${specifier}`);
        continue;
      }
      const target = resolveSource(file, specifier);
      if (target === null) continue;
      const relative = path.relative(WEB_ROOT, target);
      if (FOLLOWED_DIRS.some((dir) => relative.startsWith(dir))) queue.push(target);
    }
  }
  return found;
}

describe("브라우저 번들에 들어가는 모듈", () => {
  it("omikuji client modules avoid node builtins", () => {
    const componentsDir = path.join(WEB_ROOT, "components/omikuji");
    const components = readdirSync(componentsDir)
      .filter((name) => SOURCE_EXTENSIONS.some((ext) => name.endsWith(ext)))
      .map((name) => path.join(componentsDir, name));
    const starts = [
      path.join(WEB_ROOT, "server/omikuji/verses.ts"),
      path.join(WEB_ROOT, "server/omikuji/share-id.ts"),
      path.join(WEB_ROOT, "server/omikuji/paths.ts"),
      ...components,
    ];

    expect(components.length).toBeGreaterThan(0);
    expect(nodeBuiltinImports(starts)).toEqual([]);
  });

  it("import 를 따라가는 탐색은 시작 파일이 간접으로 부르는 node 모듈을 찾아낸다", () => {
    const starts = [path.join(WEB_ROOT, "server/omikuji/draw-store.ts")];

    expect(nodeBuiltinImports(starts)).toContain("server/omikuji/file-draw-store.ts -> node:fs");
  });
});
